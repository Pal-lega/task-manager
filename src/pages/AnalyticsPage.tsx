import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { DashboardStats } from '../types/index.ts';
import { CircularProgressCard } from '../components/CircularProgressCard.tsx';

interface AnalyticsPageProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export function AnalyticsPage({ stats, loading }: AnalyticsPageProps) {
  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-[#806B58]/10" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-[#806B58]/10" />
          <div className="h-72 rounded-2xl bg-[#806B58]/10" />
        </div>
      </div>
    );
  }

  const weeklyTotalCompleted =
    stats?.weeklyProductivity.reduce((acc, day) => acc + day.completed, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
          Productivity Analytics
        </h1>
        <p className="mt-1 text-sm text-[#806B58]">
          Live completion metrics calculated directly from your task history.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[#806B58]">Completed Today</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#30351F]">
            {stats?.completedToday ?? 0}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[#806B58]">Completed This Week</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#30351F]">
            {weeklyTotalCompleted}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[#806B58]">Completion Rate</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#30351F]">
            {stats?.completionPercentage ?? 0}%
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[#806B58]">Pending vs Completed</p>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-[#30351F]">
            {stats?.pendingTasks ?? 0} / {stats?.completedTasks ?? 0}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Daily Completed Tasks */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-[#30351F]">
              Daily Completed Tasks
            </h2>
            <p className="text-xs text-[#806B58] mt-0.5">Tasks marked done over the past 7 days</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats?.weeklyProductivity ?? []}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(128, 107, 88, 0.14)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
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
                  cursor={{ fill: 'rgba(184, 201, 174, 0.2)' }}
                  contentStyle={{
                    backgroundColor: '#FFFBF6',
                    borderColor: 'rgba(128, 107, 88, 0.25)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#30351F',
                  }}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#30351F"
                  radius={[6, 6, 0, 0]}
                  barSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Productivity Trend */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#30351F]">
                Weekly Productivity
              </h2>
              <p className="text-xs text-[#806B58] mt-0.5">Tasks created vs completed per day</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#806B58]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#B8C9AE]" />
                Completed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F5B99B]" />
                Created
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats?.weeklyProductivity ?? []}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(128, 107, 88, 0.14)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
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
                  contentStyle={{
                    backgroundColor: '#FFFBF6',
                    borderColor: 'rgba(128, 107, 88, 0.25)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#30351F',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#D98A64"
                  fill="#F5B99B"
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#30351F"
                  fill="#B8C9AE"
                  fillOpacity={0.45}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Completion Ring + Priority Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4">
          <CircularProgressCard
            completed={stats?.completedTasks ?? 0}
            pending={stats?.pendingTasks ?? 0}
            completionPercentage={stats?.completionPercentage ?? 0}
          />
        </div>

        <div className="lg:col-span-8 glass-card rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-[#30351F]">
            Priority Completion Breakdown
          </h2>
          <p className="text-xs text-[#806B58] mt-0.5 mb-4">
            How tasks are progressing across High, Medium, and Low priorities
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#806B58]/15 text-xs text-[#806B58]">
                  <th className="py-2.5 text-left font-medium">Priority</th>
                  <th className="py-2.5 text-right font-medium">Total</th>
                  <th className="py-2.5 text-right font-medium">Pending</th>
                  <th className="py-2.5 text-right font-medium">Completed</th>
                  <th className="py-2.5 text-right font-medium">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#806B58]/12">
                {(stats?.priorityDistribution ?? []).map((row) => {
                  const pct = row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0;
                  return (
                    <tr key={row.priority} className="hover:bg-[#30351F]/[0.02]">
                      <td className="py-3 font-medium text-[#30351F]">{row.priority}</td>
                      <td className="py-3 text-right font-mono-num text-[#30351F]">{row.total}</td>
                      <td className="py-3 text-right font-mono-num text-[#806B58]">{row.pending}</td>
                      <td className="py-3 text-right font-mono-num text-[#30351F]">
                        {row.completed}
                      </td>
                      <td className="py-3 text-right font-mono-num font-semibold text-[#30351F]">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
