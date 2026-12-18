import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { Task, TaskInput, TaskPriority } from '../types/index.ts';
import { getTodayDateString } from '../utils/dateUtils.ts';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (payload: TaskInput, taskId?: string) => Promise<void>;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function TaskModal({
  isOpen,
  editingTask,
  defaultDate,
  onClose,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState(getTodayDateString());
  const [dueTime, setDueTime] = useState('18:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '18:00');
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setDueDate(defaultDate || getTodayDateString());
      setDueTime('18:00');
    }
  }, [isOpen, editingTask, defaultDate]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate,
          dueTime: dueTime || '18:00',
        },
        editingTask?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#30351F]/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFBF6] border border-[#806B58]/20 shadow-2xl p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#806B58]/15">
          <h2 id="task-modal-title" className="font-display text-xl font-semibold text-[#30351F]">
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="px-4 py-3 rounded-xl bg-[#9F2B2B]/10 border border-[#9F2B2B]/20 text-sm text-[#8F2424]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-[#30351F] mb-1.5">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finalize quarterly study notes"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/70 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-sm font-medium text-[#30351F] mb-1.5">
              Description
            </label>
            <textarea
              id="task-desc"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context, steps, or links..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/70 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F] resize-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#30351F] mb-1.5">Priority</span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#FFF5EA] border border-[#806B58]/15">
              {PRIORITIES.map((level) => {
                const active = priority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium cozy-transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#30351F] text-[#FFF5EA] shadow-sm'
                        : 'text-[#806B58] hover:text-[#30351F]'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-date" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Due Date
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/70 border border-[#806B58]/25 text-[#30351F] font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              />
            </div>

            <div>
              <label htmlFor="task-time" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Due Time
              </label>
              <input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/70 border border-[#806B58]/25 text-[#30351F] font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#806B58]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5 cozy-transition whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-[#30351F] text-[#FFF5EA] hover:bg-[#242817] disabled:opacity-60 cozy-transition whitespace-nowrap shrink-0"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
