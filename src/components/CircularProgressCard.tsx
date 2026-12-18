import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface CircularProgressCardProps {
  completed: number;
  pending: number;
  completionPercentage: number;
}

export function CircularProgressCard({
  completed,
  pending,
  completionPercentage,
}: CircularProgressCardProps) {
  const total = completed + pending;
  const chartData =
    total > 0
      ? [
          { name: 'Completed', value: completed },
          { name: 'Pending', value: pending },
        ]
      : [{ name: 'No tasks', value: 1 }];

  const colors = total > 0 ? ['#30351F', '#F5B99B'] : ['#E6DCD0'];

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#30351F]">Task Progress</h3>
          <p className="text-xs text-[#806B58] mt-0.5">Overall completion balance</p>
        </div>
        <span className="font-mono-num text-sm font-semibold text-[#30351F]">
          {completionPercentage}%
        </span>
      </div>

      <div className="relative h-48 w-full my-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={76}
              paddingAngle={total > 0 && completed > 0 && pending > 0 ? 4 : 0}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, idx) => (
                <Cell key={entry.name} fill={colors[idx % colors.length]} />
              ))}
            </Pie>
            {total > 0 && (
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFBF6',
                  borderColor: 'rgba(128, 107, 88, 0.25)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#30351F',
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-mono-num text-2xl font-semibold text-[#30351F]">
            {completionPercentage}%
          </span>
          <span className="text-[11px] text-[#806B58]">Done</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#806B58]/15 text-xs">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[#806B58]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#30351F] inline-block" />
            Completed
          </span>
          <span className="font-mono-num font-semibold text-[#30351F]">{completed}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[#806B58]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F5B99B] inline-block" />
            Pending
          </span>
          <span className="font-mono-num font-semibold text-[#30351F]">{pending}</span>
        </div>
      </div>
    </div>
  );
}
