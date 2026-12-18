import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { PriorityDistributionItem } from '../types/index.ts';

interface TaskDistributionChartProps {
  data: PriorityDistributionItem[];
}

export function TaskDistributionChart({ data }: TaskDistributionChartProps) {
  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#30351F]">Task Distribution</h3>
          <p className="text-xs text-[#806B58] mt-0.5">Workload split by priority level</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#806B58]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F5B99B]" />
            Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#B8C9AE]" />
            Completed
          </span>
        </div>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 107, 88, 0.14)" vertical={false} />
            <XAxis
              dataKey="priority"
              tick={{ fill: '#806B58', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(128, 107, 88, 0.2)' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#806B58', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(184, 201, 174, 0.18)' }}
              contentStyle={{
                backgroundColor: '#FFFBF6',
                borderColor: 'rgba(128, 107, 88, 0.25)',
                borderRadius: '12px',
                fontSize: '12px',
                color: '#30351F',
              }}
            />
            <Bar dataKey="pending" name="Pending" fill="#F5B99B" radius={[6, 6, 0, 0]} barSize={26} />
            <Bar dataKey="completed" name="Completed" fill="#B8C9AE" radius={[6, 6, 0, 0]} barSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
