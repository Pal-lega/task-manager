import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Task } from '../types/index.ts';
import { buildMonthGrid, formatDateHuman, getTodayDateString } from '../utils/dateUtils.ts';
import { TaskRow } from '../components/TaskRow.tsx';

interface CalendarPageProps {
  tasks: Task[];
  initialSelectedDate?: string;
  onToggleTask: (taskId: string) => Promise<void>;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => Promise<void>;
  onFocusTask: (task: Task) => void;
  onAddTaskForDate: (dateStr: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage({
  tasks,
  initialSelectedDate,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onFocusTask,
  onAddTaskForDate,
}: CalendarPageProps) {
  const initialDate = initialSelectedDate || getTodayDateString();
  const [yInit, mInit] = initialDate.split('-').map(Number);

  const [cursor, setCursor] = useState({
    year: yInit || new Date().getFullYear(),
    month: mInit ? mInit - 1 : new Date().getMonth(),
  });
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor.year, cursor.month]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDate) || [];

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function jumpToToday() {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDate(getTodayDateString());
  }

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
            Monthly Calendar
          </h1>
          <p className="mt-1 text-sm text-[#806B58]">
            Explore scheduled tasks by due date and plan upcoming weeks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={jumpToToday}
            className="px-3.5 py-2 rounded-xl bg-[#FFFBF6] border border-[#806B58]/20 text-xs font-medium text-[#30351F] hover:bg-[#30351F]/5 cozy-transition whitespace-nowrap shrink-0"
          >
            Today
          </button>
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-2 rounded-xl bg-[#FFFBF6] border border-[#806B58]/20 text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display text-base font-semibold text-[#30351F] min-w-[140px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-2 rounded-xl bg-[#FFFBF6] border border-[#806B58]/20 text-[#30351F] hover:bg-[#30351F]/5 cozy-transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Grid */}
        <div className="xl:col-span-8 glass-card rounded-2xl p-4 sm:p-6">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-[#806B58] mb-3">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateStr) || [];
              const isSelected = cell.dateStr === selectedDate;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`min-h-[74px] sm:min-h-[90px] p-2 rounded-xl border text-left flex flex-col justify-between cozy-transition ${
                    isSelected
                      ? 'bg-[#30351F] text-[#FFF5EA] border-[#30351F]'
                      : cell.isToday
                      ? 'bg-[#F5B99B]/30 border-[#806B58]/30 text-[#30351F]'
                      : cell.inCurrentMonth
                      ? 'bg-[#FFF5EA]/65 border-[#806B58]/12 text-[#30351F] hover:border-[#806B58]/35'
                      : 'bg-transparent border-transparent text-[#806B58]/45 hover:bg-[#30351F]/5'
                  }`}
                >
                  <span className="font-mono-num text-xs font-semibold">{cell.dayNumber}</span>

                  {dayTasks.length > 0 && (
                    <div className="space-y-1 mt-1 w-full overflow-hidden">
                      {dayTasks.slice(0, 2).map((task) => (
                        <p
                          key={task.id}
                          className={`text-[11px] leading-tight truncate ${
                            isSelected
                              ? task.status === 'Completed'
                                ? 'text-[#B8C9AE] line-through'
                                : 'text-[#F5B99B]'
                              : task.status === 'Completed'
                              ? 'text-[#806B58] line-through'
                              : 'text-[#30351F] font-medium'
                          }`}
                        >
                          {task.title}
                        </p>
                      ))}
                      {dayTasks.length > 2 && (
                        <p
                          className={`text-[10px] font-mono-num ${
                            isSelected ? 'text-[#FFF5EA]/80' : 'text-[#806B58]'
                          }`}
                        >
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail Drawer */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#806B58]/15">
            <div>
              <p className="text-xs text-[#806B58]">Selected Date</p>
              <h2 className="font-display text-lg font-semibold text-[#30351F]">
                {formatDateHuman(selectedDate)}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onAddTaskForDate(selectedDate)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#30351F] text-[#FFF5EA] text-xs font-medium hover:bg-[#242817] cozy-transition whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {selectedDayTasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#30351F]">No tasks due on this day</p>
              <p className="mt-1 text-xs text-[#806B58]">
                Click Add Task above to schedule something for {formatDateHuman(selectedDate)}.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {selectedDayTasks.map((task) => (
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
      </div>
    </div>
  );
}
