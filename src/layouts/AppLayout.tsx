import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  CalendarDays,
  BarChart3,
  UserCog,
  LogOut,
  Plus,
  Menu,
  X,
  Leaf,
} from 'lucide-react';
import { AppView, User } from '../types/index.ts';
import { UserAvatar } from '../components/UserAvatar.tsx';

interface AppLayoutProps {
  user: User;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onNewTask: () => void;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus Mode', icon: Timer },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: UserCog },
];

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  tasks: 'All Tasks',
  focus: 'Focus Mode',
  calendar: 'Calendar',
  analytics: 'Productivity Analytics',
  profile: 'Profile & Settings',
};

export function AppLayout({
  user,
  activeView,
  onNavigate,
  onNewTask,
  onLogout,
  children,
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNavClick(view: AppView) {
    onNavigate(view);
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#FFF5EA] text-[#30351F] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 glass-sidebar z-30">
        <div className="px-6 py-6 flex items-center gap-2.5 border-b border-[#806B58]/12">
          <div className="w-9 h-9 rounded-xl bg-[#30351F] text-[#F5B99B] flex items-center justify-center shrink-0">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight text-[#30351F] whitespace-nowrap shrink-0">
            MyTasks
          </span>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cozy-transition whitespace-nowrap ${
                  active
                    ? 'bg-[#30351F] text-[#FFF5EA] shadow-sm'
                    : 'text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#806B58]/12 space-y-3">
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#30351F]/5 cozy-transition text-left"
          >
            <UserAvatar user={user} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#30351F] truncate">{user.name}</p>
              <p className="text-xs text-[#806B58] truncate">{user.email}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#806B58] hover:text-[#A63A2B] hover:bg-[#A63A2B]/8 cozy-transition whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#30351F]/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#FFF9F2] h-full flex flex-col border-r border-[#806B58]/20 shadow-2xl z-10">
            <div className="px-5 py-5 flex items-center justify-between border-b border-[#806B58]/12">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#30351F] text-[#F5B99B] flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <span className="font-display text-lg font-semibold text-[#30351F]">MyTasks</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-2 rounded-lg text-[#806B58] hover:text-[#30351F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cozy-transition ${
                      active
                        ? 'bg-[#30351F] text-[#FFF5EA]'
                        : 'text-[#806B58] hover:text-[#30351F] hover:bg-[#30351F]/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#806B58]/12">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A63A2B] hover:bg-[#A63A2B]/8"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#FFF5EA]/88 backdrop-blur-md border-b border-[#806B58]/12 px-4 sm:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-xl text-[#30351F] hover:bg-[#30351F]/5"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm text-[#806B58] min-w-0">
                <span className="hidden sm:inline whitespace-nowrap">MyTasks</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-[#30351F] truncate">
                  {VIEW_TITLES[activeView]}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onNewTask}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] cozy-transition whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
