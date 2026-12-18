import React, { useState } from 'react';
import { Plus } from 'lucide-react';

interface EmptyTasksStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyTasksState({
  title = 'Your notebook is clear',
  description = 'Add your first task with a priority and due date to start shaping your day.',
  actionLabel = 'Create First Task',
  onAction,
}: EmptyTasksStateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="glass-card rounded-2xl p-8 sm:p-10 flex flex-col items-center text-center">
      <div className="w-36 h-36 rounded-2xl overflow-hidden border border-[#806B58]/15 bg-[#FFF5EA] mb-5">
        {!imgFailed ? (
          <img
            src="/src/assets/images/empty_tasks_journal_1797601700453.jpg"
            alt="Closed linen journal with olive ribbon"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#B8C9AE]/30 to-[#F5B99B]/25" />
        )}
      </div>

      <h3 className="font-display text-xl font-semibold text-[#30351F]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#806B58] max-w-md">{description}</p>

      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] cozy-transition whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
