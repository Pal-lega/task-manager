import React from 'react';
import { ArrowRight, Check, Clock, AlertCircle, ListTodo, CheckCircle2, Timer } from 'lucide-react';
import { AppView, DashboardStats, Task, User } from '../types/index.ts';
import { formatShortDate, formatTime12h, getGreeting, isTaskOverdue } from '../utils/dateUtils.ts';
import { DailyMotivationCard } from '../components/DailyMotivationCard.tsx';
import { CircularProgressCard } from '../components/CircularProgressCard.tsx';
import { TaskDistributionChart } from '../components/TaskDistributionChart.tsx';
import { CalendarWidget } from '../components/CalendarWidget.tsx';
import { EmptyTasksState } from '../components/EmptyTasksState.tsx';

interface DashboardPageProps {
  user: User;
  stats: DashboardStats | null;
  allTasks: Task[];
  loading: boolean;
  error: string | null;
  onToggleTask: (taskId: string) => Promise<void>;
  onOpenNewTask: () => void;
  onStartFocus: (task: Task) => void;
  onNavigate: (view: AppView) => void;
  onOpenCalendarDate: (dateStr: string) => void;
}

export function DashboardPage({
  user,
  stats,
  allTasks,
  loading,
  error,
  onToggleTask,
  onOpenNewTask,
  onStartFocus,
  onNavigate,
  onOpenCalendarDate,
}: DashboardPageProps) {
  const firstName = user.name.split(' ')[0] || user.name;
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 rounded-2xl bg-[#806B58]/10" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#806B58]/10" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 rounded-2xl bg-[#806B58]/10" />
          <div className="lg:col-span-5 h-72 rounded-2xl bg-[#806B58]/10" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      accent: 'bg-[#30351F]/8 text-[#30351F]',
    },
    {
      label: 'Pending Tasks',
      value: stats?.pendingTasks ?? 0,
      icon: Clock,
      accent: 'bg-[#F5B99B]/45 text-[#30351F]',
    },
    {
      label: 'Completed Tasks',
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      accent: 'bg-[#B8C9AE]/45 text-[#30351F]',
    },
    {
      label: 'Overdue Tasks',
      value: stats?.overdueTasks ?? 0,
      icon: AlertCircle,
      accent: 'bg-[#A63A2B]/12 text-[#A63A2B]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#806B58]">{todayLabel}</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#30351F] text-balance">
            Hello, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[#806B58]">
            {getGreeting()}. Here is your live workspace overview.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30351F] hover:text-[#806B58] cozy-transition self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <span>Manage all tasks</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-[#A63A2B]/10 border border-[#A63A2B]/20 text-sm text-[#8F2424]">
          {error}
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-card rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#806B58]">{card.label}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 font-mono-num text-3xl font-semibold text-[#30351F]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Daily Motivation */}
      <DailyMotivationCard />

      {/* Today's Focus + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Today's Focus */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#30351F]">Today&apos;s Focus</h2>
              <p className="text-xs text-[#806B58] mt-0.5">Due today and high-priority items</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('focus')}
              className="text-xs font-medium text-[#30351F] hover:text-[#806B58] whitespace-nowrap shrink-0"
            >
              Open Focus Mode
            </button>
          </div>

          {!stats || stats.todaysFocus.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <p className="text-sm font-medium text-[#30351F]">No urgent tasks lined up</p>
              <p className="mt-1 text-xs text-[#806B58] max-w-xs">
                Add a task due today or mark an important item as High priority.
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 px-4 py-2 rounded-xl bg-[#30351F] text-[#FFF5EA] text-xs font-medium hover:bg-[#242817] cozy-transition whitespace-nowrap shrink-0"
              >
                Add Focus Task
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {stats.todaysFocus.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#FFF5EA]/70 border border-[#806B58]/12"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={`Complete ${task.title}`}
                        className="mt-0.5 w-4 h-4 rounded border border-[#806B58]/50 bg-[#FFFBF6] hover:border-[#30351F] flex items-center justify-center shrink-0"
                      >
                        {task.status === 'Completed' && <Check className="w-3 h-3" />}
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#30351F] truncate">{task.title}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[#806B58]">
                          <span>{task.priority}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-mono-num ${overdue ? 'text-[#A63A2B] font-medium' : ''}`}>
                            {formatShortDate(task.dueDate)} {formatTime12h(task.dueTime)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartFocus(task)}
                      title="Focus on this task"
                      className="p-2 rounded-lg text-[#30351F] bg-[#F5B99B]/45 hover:bg-[#F5B99B]/75 cozy-transition shrink-0"
                    >
                      <Timer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Circular Progress */}
        <div className="lg:col-span-3">
          <CircularProgressCard
            completed={stats?.completedTasks ?? 0}
            pending={stats?.pendingTasks ?? 0}
            completionPercentage={stats?.completionPercentage ?? 0}
          />
        </div>

        {/* Priority Distribution */}
        <div className="lg:col-span-4">
          <TaskDistributionChart data={stats?.priorityDistribution ?? []} />
        </div>
      </div>

      {/* Upcoming Tasks + Calendar Widget */}
      {allTasks.length === 0 ? (
        <EmptyTasksState onAction={onOpenNewTask} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#30351F]">Upcoming Tasks</h2>
                <p className="text-xs text-[#806B58] mt-0.5">Next pending tasks ordered by deadline</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-[#30351F] hover:text-[#806B58] whitespace-nowrap shrink-0"
              >
                View all
              </button>
            </div>

            {!stats || stats.upcomingTasks.length === 0 ? (
              <p className="py-6 text-sm text-[#806B58] text-center">
                All your tasks are completed. Enjoy the calm!
              </p>
            ) : (
              <div className="divide-y divide-[#806B58]/12">
                {stats.upcomingTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <div
                      key={task.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={`Mark ${task.title} complete`}
                          className="w-4 h-4 rounded border border-[#806B58]/45 bg-[#FFF5EA] hover:border-[#30351F] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#30351F] truncate">{task.title}</p>
                          <p className="text-xs text-[#806B58]">
                            {task.priority} Priority
                            {overdue ? ' · Overdue' : ''}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`font-mono-num text-xs whitespace-nowrap shrink-0 ${
                          overdue ? 'text-[#A63A2B] font-medium' : 'text-[#806B58]'
                        }`}
                      >
                        {formatShortDate(task.dueDate)} · {formatTime12h(task.dueTime)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <CalendarWidget tasks={allTasks} onOpenCalendar={onOpenCalendarDate} />
          </div>
        </div>
      )}
    </div>
  );
}
