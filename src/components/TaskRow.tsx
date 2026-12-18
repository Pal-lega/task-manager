import React, { useState } from 'react';
import { Check, Pencil, Trash2, Timer, RotateCcw } from 'lucide-react';
import { Task } from '../types/index.ts';
import { formatDateHuman, formatTime12h, isTaskOverdue } from '../utils/dateUtils.ts';

interface TaskRowProps {
  task: Task;
  onToggle: (taskId: string) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => Promise<void>;
  onFocus?: (task: Task) => void;
}

export function TaskRow({ task, onToggle, onEdit, onDelete, onFocus }: TaskRowProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const completed = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  const priorityColor =
    task.priority === 'High'
      ? 'text-[#A63A2B] font-semibold'
      : task.priority === 'Medium'
      ? 'text-[#806B58] font-medium'
      : 'text-[#5C7050] font-medium';

  async function handleToggle() {
    if (busy) return;
    setBusy(true);
    try {
      await onToggle(task.id);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    try {
      await onDelete(task.id);
    } finally {
      setBusy(false);
      setConfirmingDelete(false);
    }
  }

  return (
    <div
      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-xl border cozy-transition ${
        completed
          ? 'bg-[#B8C9AE]/15 border-[#806B58]/10'
          : 'bg-[#FFFBF6]/80 border-[#806B58]/15 hover:border-[#806B58]/30'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={handleToggle}
          disabled={busy}
          aria-label={completed ? `Reopen "${task.title}"` : `Complete "${task.title}"`}
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cozy-transition ${
            completed
              ? 'bg-[#30351F] border-[#30351F] text-[#FFF5EA]'
              : 'border-[#806B58]/45 bg-[#FFF5EA] hover:border-[#30351F]'
          }`}
        >
          {completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h3
              className={`text-sm sm:text-[15px] font-medium truncate ${
                completed ? 'line-through text-[#806B58]' : 'text-[#30351F]'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="mt-0.5 text-xs text-[#806B58] line-clamp-1">{task.description}</p>
          )}

          <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#806B58]">
            <span className={priorityColor}>{task.priority} Priority</span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono-num ${overdue ? 'text-[#A63A2B] font-medium' : ''}`}>
              {formatDateHuman(task.dueDate)}
              {task.dueTime ? ` at ${formatTime12h(task.dueTime)}` : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span className={overdue ? 'text-[#A63A2B] font-medium' : ''}>
              {completed ? 'Completed' : overdue ? 'Overdue' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
        {!completed && onFocus && (
          <button
            type="button"
            onClick={() => onFocus(task)}
            title="Start Focus Session"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#30351F] bg-[#F5B99B]/45 hover:bg-[#F5B99B]/75 cozy-transition whitespace-nowrap shrink-0"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Focus</span>
          </button>
        )}

        {completed && (
          <button
            type="button"
            onClick={handleToggle}
            disabled={busy}
            title="Reopen Task"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#30351F] hover:bg-[#30351F]/8 cozy-transition whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reopen</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="p-2 rounded-lg text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
        >
          <Pencil className="w-4 h-4" />
        </button>

        {confirmingDelete ? (
          <div className="flex items-center gap-1 pl-1">
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#A63A2B] text-white hover:bg-[#8E2F22] cozy-transition whitespace-nowrap shrink-0"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="px-2 py-1 rounded-lg text-xs font-medium text-[#806B58] hover:text-[#30351F] cozy-transition whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label={`Delete ${task.title}`}
            className="p-2 rounded-lg text-[#806B58] hover:text-[#A63A2B] hover:bg-[#A63A2B]/8 cozy-transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
