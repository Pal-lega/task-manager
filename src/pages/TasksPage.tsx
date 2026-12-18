import React, { useEffect, useState } from 'react';
import { Search, ArrowUpDown, Plus } from 'lucide-react';
import { Task, TaskFilters, TaskPriority, TaskStatus } from '../types/index.ts';
import { TaskRow } from '../components/TaskRow.tsx';
import { EmptyTasksState } from '../components/EmptyTasksState.tsx';

interface TasksPageProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  onFilterChange: (filters: Partial<TaskFilters>) => Promise<Task[]>;
  onToggleTask: (taskId: string) => Promise<void>;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => Promise<void>;
  onFocusTask: (task: Task) => void;
  onOpenNewTask: () => void;
}

const STATUS_OPTIONS: Array<'All' | TaskStatus> = ['All', 'Pending', 'Completed'];
const PRIORITY_OPTIONS: Array<'All' | TaskPriority> = ['All', 'High', 'Medium', 'Low'];

export function TasksPage({
  tasks,
  loading,
  error,
  onFilterChange,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onFocusTask,
  onOpenNewTask,
}: TasksPageProps) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'All' | TaskStatus>('All');
  const [priority, setPriority] = useState<'All' | TaskPriority>('All');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFilterChange({ search, status, priority, sortBy, order }).catch(() => {});
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search, status, priority, sortBy, order, onFilterChange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
            Task Workspace
          </h1>
          <p className="mt-1 text-sm text-[#806B58]">
            Search, filter, sort, and organize every task in one calm list.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] cozy-transition self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Controls Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#806B58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or notes..."
              aria-label="Search tasks"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/20 text-sm text-[#30351F] placeholder-[#806B58]/65 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
            />
          </div>

          {/* Sort & Priority */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'All' | TaskPriority)}
              aria-label="Filter by priority"
              className="px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/20 text-sm text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Priorities' : `${opt} Priority`}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'dueDate' | 'priority' | 'createdAt')}
              aria-label="Sort tasks by"
              className="px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/20 text-sm text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
            >
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="createdAt">Sort by Created Date</option>
            </select>

            <button
              type="button"
              onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/20 text-sm font-medium text-[#30351F] hover:bg-[#30351F]/5 cozy-transition whitespace-nowrap shrink-0"
            >
              <ArrowUpDown className="w-4 h-4 text-[#806B58]" />
              <span>{order === 'asc' ? 'Ascending' : 'Descending'}</span>
            </button>
          </div>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#806B58]/12 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FFF5EA] border border-[#806B58]/15">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatus(opt)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cozy-transition whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#30351F] text-[#FFF5EA] shadow-sm'
                      : 'text-[#806B58] hover:text-[#30351F]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#806B58] font-mono-num">
            Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-[#A63A2B]/10 border border-[#A63A2B]/20 text-sm text-[#8F2424]">
          {error}
        </div>
      )}

      {/* Task List */}
      {loading && tasks.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[#806B58]/10" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyTasksState
          title={search || status !== 'All' || priority !== 'All' ? 'No matching tasks' : 'No tasks yet'}
          description={
            search || status !== 'All' || priority !== 'All'
              ? 'Try clearing your search query or switching status filters.'
              : 'Create your first task to start tracking priorities and deadlines.'
          }
          actionLabel={search || status !== 'All' || priority !== 'All' ? 'Reset Filters' : 'Create First Task'}
          onAction={() => {
            if (search || status !== 'All' || priority !== 'All') {
              setSearch('');
              setStatus('All');
              setPriority('All');
            } else {
              onOpenNewTask();
            }
          }}
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={onToggleTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onFocus={onFocusTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
