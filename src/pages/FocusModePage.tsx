import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Plus } from 'lucide-react';
import { Task } from '../types/index.ts';
import { usePomodoro } from '../hooks/usePomodoro.ts';
import { formatDateHuman, formatTime12h } from '../utils/dateUtils.ts';

interface FocusModePageProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string | null) => void;
  onCompleteTask: (taskId: string) => Promise<void>;
  onOpenNewTask: () => void;
}

export function FocusModePage({
  tasks,
  selectedTaskId,
  onSelectTask,
  onCompleteTask,
  onOpenNewTask,
}: FocusModePageProps) {
  const pendingTasks = tasks.filter((t) => t.status === 'Pending');
  const { formattedTime, isRunning, progress, sessionsCompleted, start, pause, reset } =
    usePomodoro(25 * 60);
  const [completing, setCompleting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!selectedTaskId && pendingTasks.length > 0) {
      onSelectTask(pendingTasks[0].id);
    } else if (selectedTaskId && !pendingTasks.some((t) => t.id === selectedTaskId)) {
      onSelectTask(pendingTasks[0]?.id ?? null);
    }
  }, [pendingTasks, selectedTaskId, onSelectTask]);

  const activeTask = pendingTasks.find((t) => t.id === selectedTaskId) || pendingTasks[0] || null;

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  async function handleComplete() {
    if (!activeTask || completing) return;
    setCompleting(true);
    try {
      await onCompleteTask(activeTask.id);
      reset();
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
          Focus Mode
        </h1>
        <p className="mt-1 text-sm text-[#806B58]">
          Pick one task, silence distractions, and work through a 25-minute calm sprint.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Timer Sanctuary Card */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-10 flex flex-col items-center justify-center text-center">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 216 216">
              <circle
                cx="108"
                cy="108"
                r={radius}
                fill="none"
                stroke="rgba(128, 107, 88, 0.16)"
                strokeWidth="12"
              />
              <circle
                cx="108"
                cy="108"
                r={radius}
                fill="none"
                stroke={isRunning ? '#30351F' : '#F5B99B'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-num text-4xl sm:text-5xl font-semibold text-[#30351F]">
                {formattedTime}
              </span>
              <span className="mt-1 text-xs font-medium text-[#806B58]">
                {isRunning ? 'Deep Focus Active' : '25-Minute Pomodoro'}
              </span>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center gap-3 flex-wrap">
            {!isRunning ? (
              <button
                type="button"
                onClick={start}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] cozy-transition whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4" />
                <span>Start Timer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={pause}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F5B99B] text-[#30351F] text-sm font-semibold hover:bg-[#f0a985] cozy-transition whitespace-nowrap shrink-0"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFF5EA] border border-[#806B58]/25 text-sm font-medium text-[#30351F] hover:bg-[#30351F]/5 cozy-transition whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          <p className="mt-5 text-xs text-[#806B58] font-mono-num">
            Sessions completed this sitting: {sessionsCompleted}
          </p>
        </div>

        {/* Selected Task & Calm Sanctuary Visual */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-card rounded-2xl p-6 flex-1 flex flex-col justify-between">
            <div>
              <label
                htmlFor="focus-task-select"
                className="block text-xs font-medium text-[#806B58] mb-2"
              >
                Active Focus Task
              </label>

              {pendingTasks.length === 0 ? (
                <div className="py-4">
                  <p className="font-display text-lg font-semibold text-[#30351F]">
                    All tasks are complete
                  </p>
                  <p className="mt-1 text-sm text-[#806B58]">
                    Create a new pending task whenever you are ready for another focus block.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewTask}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#30351F] text-[#FFF5EA] text-xs font-medium hover:bg-[#242817] cozy-transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Task</span>
                  </button>
                </div>
              ) : (
                <>
                  <select
                    id="focus-task-select"
                    value={activeTask?.id || ''}
                    onChange={(e) => onSelectTask(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA] border border-[#806B58]/25 text-sm font-medium text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
                  >
                    {pendingTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.priority})
                      </option>
                    ))}
                  </select>

                  {activeTask && (
                    <div className="mt-5 pt-4 border-t border-[#806B58]/15 space-y-2">
                      <h2 className="font-display text-xl font-semibold text-[#30351F]">
                        {activeTask.title}
                      </h2>
                      <p className="text-sm text-[#806B58] leading-relaxed">
                        {activeTask.description || 'No additional notes for this task.'}
                      </p>
                      <div className="pt-1 flex items-center flex-wrap gap-2 text-xs text-[#806B58]">
                        <span className="font-medium text-[#30351F]">
                          {activeTask.priority} Priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          Due {formatDateHuman(activeTask.dueDate)} at{' '}
                          {formatTime12h(activeTask.dueTime)}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {activeTask && (
              <button
                type="button"
                onClick={handleComplete}
                disabled={completing}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#B8C9AE] text-[#30351F] text-sm font-semibold hover:bg-[#a6ba9b] disabled:opacity-60 cozy-transition whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Task Completed</span>
              </button>
            )}
          </div>

          <div className="glass-card rounded-2xl overflow-hidden h-44 bg-[#FFF5EA]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/focus_calm_sanctuary_1797601701944.jpg"
                alt="Calm study corner with warm desk lamp and hourglass"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#F5B99B]/35 to-[#B8C9AE]/35" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
