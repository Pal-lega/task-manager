import { Response } from 'express';
import mongoose from 'mongoose';
import { Task, TaskPriority, TaskStatus, ITask } from '../models/Task.ts';
import { AuthenticatedRequest } from '../middleware/authMiddleware.ts';

const VALID_PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];
const VALID_STATUSES: TaskStatus[] = ['Pending', 'Completed'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getPriorityRank(priority: TaskPriority): number {
  if (priority === 'High') return 1;
  if (priority === 'Medium') return 2;
  return 3;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNowTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function isTaskOverdue(task: Pick<ITask, 'status' | 'dueDate' | 'dueTime'>, today: string, nowTime: string): boolean {
  if (task.status === 'Completed') return false;
  if (task.dueDate < today) return true;
  if (task.dueDate === today && task.dueTime && task.dueTime < nowTime) return true;
  return false;
}

function formatTask(task: ITask) {
  return {
    id: task._id.toString(),
    userId: task.userId.toString(),
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    dueTime: task.dueTime,
    status: task.status,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export async function getTasks(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const filter: Record<string, unknown> = { userId: userObjectId };

    const { search, status, priority, sortBy, order } = req.query;

    if (typeof status === 'string' && VALID_STATUSES.includes(status as TaskStatus)) {
      filter.status = status;
    }

    if (typeof priority === 'string' && VALID_PRIORITIES.includes(priority as TaskPriority)) {
      filter.priority = priority;
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      const safeRegex = new RegExp(escapeRegExp(search.trim()), 'i');
      filter.$or = [{ title: safeRegex }, { description: safeRegex }];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    const sortField = typeof sortBy === 'string' ? sortBy : 'dueDate';
    const sortDir = order === 'desc' ? -1 : 1;

    tasks.sort((a, b) => {
      if (sortField === 'priority') {
        const diff = getPriorityRank(a.priority) - getPriorityRank(b.priority);
        if (diff !== 0) return diff * sortDir;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortField === 'createdAt') {
        return (a.createdAt.getTime() - b.createdAt.getTime()) * sortDir;
      }
      // Default: sort by dueDate + dueTime
      const dateCmp = a.dueDate.localeCompare(b.dueDate);
      if (dateCmp !== 0) return dateCmp * sortDir;
      return (a.dueTime || '').localeCompare(b.dueTime || '') * sortDir;
    });

    res.json({ tasks: tasks.map(formatTask) });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Failed to load tasks.' });
  }
}

export async function getDashboardStats(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const allTasks = await Task.find({ userId: userObjectId }).sort({ dueDate: 1, dueTime: 1 });

    const today = getTodayDateString();
    const nowTime = getNowTimeString();

    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.status === 'Completed').length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueTasks = allTasks.filter((t) => isTaskOverdue(t, today, nowTime)).length;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Today's focus: pending tasks due today first, then high priority pending
    const pendingList = allTasks.filter((t) => t.status === 'Pending');
    const dueToday = pendingList.filter((t) => t.dueDate === today);
    const highPriorityOther = pendingList.filter((t) => t.dueDate !== today && t.priority === 'High');
    const todaysFocus = [...dueToday, ...highPriorityOther].slice(0, 5).map(formatTask);

    // Upcoming tasks: pending tasks sorted by due date
    const upcomingTasks = pendingList
      .slice()
      .sort((a, b) => {
        const d = a.dueDate.localeCompare(b.dueDate);
        return d !== 0 ? d : (a.dueTime || '').localeCompare(b.dueTime || '');
      })
      .slice(0, 6)
      .map(formatTask);

    // Priority distribution
    const priorityDistribution = VALID_PRIORITIES.map((level) => {
      const matching = allTasks.filter((t) => t.priority === level);
      return {
        priority: level,
        total: matching.length,
        pending: matching.filter((t) => t.status === 'Pending').length,
        completed: matching.filter((t) => t.status === 'Completed').length,
      };
    });

    // Weekly productivity (last 7 days including today)
    const weeklyProductivity: Array<{
      date: string;
      label: string;
      completed: number;
      created: number;
    }> = [];

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${day}`;
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });

      const completedOnDay = allTasks.filter((t) => {
        if (t.status !== 'Completed') return false;
        const refDate = t.completedAt || t.updatedAt;
        const ry = refDate.getFullYear();
        const rm = String(refDate.getMonth() + 1).padStart(2, '0');
        const rd = String(refDate.getDate()).padStart(2, '0');
        return `${ry}-${rm}-${rd}` === dateStr;
      }).length;

      const createdOnDay = allTasks.filter((t) => {
        const c = t.createdAt;
        const cy = c.getFullYear();
        const cm = String(c.getMonth() + 1).padStart(2, '0');
        const cd = String(c.getDate()).padStart(2, '0');
        return `${cy}-${cm}-${cd}` === dateStr;
      }).length;

      weeklyProductivity.push({
        date: dateStr,
        label,
        completed: completedOnDay,
        created: createdOnDay,
      });
    }

    const completedToday = weeklyProductivity[weeklyProductivity.length - 1]?.completed ?? 0;

    res.json({
      stats: {
        totalTasks,
        pendingTasks,
        completedTasks,
        overdueTasks,
        completedToday,
        completionPercentage,
        todaysFocus,
        upcomingTasks,
        priorityDistribution,
        weeklyProductivity,
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to load productivity statistics.' });
  }
}

export async function createTask(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const { title, description, priority, dueDate, dueTime } = req.body ?? {};

    if (typeof title !== 'string' || title.trim().length === 0) {
      res.status(400).json({ message: 'Task title is required.' });
      return;
    }
    if (title.trim().length > 140) {
      res.status(400).json({ message: 'Task title cannot exceed 140 characters.' });
      return;
    }

    const cleanDescription = typeof description === 'string' ? description.trim().slice(0, 1000) : '';
    const cleanPriority: TaskPriority = VALID_PRIORITIES.includes(priority) ? priority : 'Medium';

    if (typeof dueDate !== 'string' || !DATE_REGEX.test(dueDate)) {
      res.status(400).json({ message: 'Valid due date (YYYY-MM-DD) is required.' });
      return;
    }

    const cleanDueTime =
      typeof dueTime === 'string' && TIME_REGEX.test(dueTime) ? dueTime : '18:00';

    const task = await Task.create({
      userId: new mongoose.Types.ObjectId(req.user.id),
      title: title.trim(),
      description: cleanDescription,
      priority: cleanPriority,
      dueDate,
      dueTime: cleanDueTime,
      status: 'Pending',
      completedAt: null,
    });

    res.status(201).json({ task: formatTask(task) });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Failed to create task.' });
  }
}

export async function updateTask(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid task ID.' });
      return;
    }

    const existingTask = await Task.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(req.user.id),
    });

    if (!existingTask) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    const { title, description, priority, dueDate, dueTime, status } = req.body ?? {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0 || title.trim().length > 140) {
        res.status(400).json({ message: 'Task title must be between 1 and 140 characters.' });
        return;
      }
      existingTask.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        res.status(400).json({ message: 'Description must be text.' });
        return;
      }
      existingTask.description = description.trim().slice(0, 1000);
    }

    if (priority !== undefined) {
      if (!VALID_PRIORITIES.includes(priority)) {
        res.status(400).json({ message: 'Priority must be High, Medium, or Low.' });
        return;
      }
      existingTask.priority = priority;
    }

    if (dueDate !== undefined) {
      if (typeof dueDate !== 'string' || !DATE_REGEX.test(dueDate)) {
        res.status(400).json({ message: 'Valid due date (YYYY-MM-DD) is required.' });
        return;
      }
      existingTask.dueDate = dueDate;
    }

    if (dueTime !== undefined) {
      if (typeof dueTime !== 'string' || !TIME_REGEX.test(dueTime)) {
        res.status(400).json({ message: 'Valid due time (HH:MM) is required.' });
        return;
      }
      existingTask.dueTime = dueTime;
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        res.status(400).json({ message: 'Status must be Pending or Completed.' });
        return;
      }
      if (status === 'Completed' && existingTask.status !== 'Completed') {
        existingTask.completedAt = new Date();
      } else if (status === 'Pending') {
        existingTask.completedAt = null;
      }
      existingTask.status = status;
    }

    await existingTask.save();
    res.json({ task: formatTask(existingTask) });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Failed to update task.' });
  }
}

export async function toggleTaskStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid task ID.' });
      return;
    }

    const task = await Task.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(req.user.id),
    });

    if (!task) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    if (task.status === 'Pending') {
      task.status = 'Completed';
      task.completedAt = new Date();
    } else {
      task.status = 'Pending';
      task.completedAt = null;
    }

    await task.save();
    res.json({ task: formatTask(task) });
  } catch (error) {
    console.error('Toggle task error:', error);
    res.status(500).json({ message: 'Failed to update task status.' });
  }
}

export async function deleteTask(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated.' });
      return;
    }

    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid task ID.' });
      return;
    }

    const deleted = await Task.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(req.user.id),
    });

    if (!deleted) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    res.json({ message: 'Task deleted successfully.', id });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Failed to delete task.' });
  }
}
