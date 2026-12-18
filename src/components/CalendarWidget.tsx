import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Task } from '../types/index.ts';
import { buildMonthGrid } from '../utils/dateUtils.ts';

interface CalendarWidgetProps {
  tasks: Task[];
  onOpenCalendar?: (dateStr: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function CalendarWidget({ tasks, onOpenCalendar }: CalendarWidgetProps) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor.year, cursor.month]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, { pending: number; completed: number }>();
    for (const task of tasks) {
      const entry = map.get(task.dueDate) || { pending: 0, completed: 0 };
      if (task.status === 'Completed') entry.completed += 1;
      else entry.pending += 1;
      map.set(task.dueDate, entry);
    }
    return map;
  }, [tasks]);

  const monthTitle = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function prevMonth() {
    setCursor((prev) =>
      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }
    );
  }

  function nextMonth() {
    setCursor((prev) =>
      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }
    );
  }

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="font-display text-lg font-semibold text-[#30351F]">{monthTitle}</h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-1.5 rounded-lg text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-1.5 rounded-lg text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#806B58] mb-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const info = tasksByDate.get(cell.dateStr);
          const hasPending = (info?.pending || 0) > 0;
          const hasCompleted = (info?.completed || 0) > 0;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onOpenCalendar?.(cell.dateStr)}
              className={`h-9 rounded-lg flex flex-col items-center justify-center text-xs font-mono-num cozy-transition ${
                cell.isToday
                  ? 'bg-[#30351F] text-[#FFF5EA] font-semibold'
                  : cell.inCurrentMonth
                  ? 'text-[#30351F] hover:bg-[#F5B99B]/35'
                  : 'text-[#806B58]/45 hover:bg-[#30351F]/5'
              }`}
            >
              <span>{cell.dayNumber}</span>
              {(hasPending || hasCompleted) && (
                <span className="flex items-center gap-0.5 mt-0.5">
                  {hasPending && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        cell.isToday ? 'bg-[#F5B99B]' : 'bg-[#D97C54]'
                      }`}
                    />
                  )}
                  {hasCompleted && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        cell.isToday ? 'bg-[#B8C9AE]' : 'bg-[#5C7050]'
                      }`}
                    />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
