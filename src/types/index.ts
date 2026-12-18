export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'Completed';
export type AppView = 'dashboard' | 'tasks' | 'focus' | 'calendar' | 'analytics' | 'profile';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  dueTime: string;
  status: TaskStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  dueTime: string;
  status?: TaskStatus;
}

export interface PriorityDistributionItem {
  priority: TaskPriority;
  total: number;
  pending: number;
  completed: number;
}

export interface WeeklyProductivityItem {
  date: string;
  label: string;
  completed: number;
  created: number;
}

export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completedToday: number;
  completionPercentage: number;
  todaysFocus: Task[];
  upcomingTasks: Task[];
  priorityDistribution: PriorityDistributionItem[];
  weeklyProductivity: WeeklyProductivityItem[];
}

export interface TaskFilters {
  search: string;
  status: 'All' | TaskStatus;
  priority: 'All' | TaskPriority;
  sortBy: 'dueDate' | 'priority' | 'createdAt';
  order: 'asc' | 'desc';
}
