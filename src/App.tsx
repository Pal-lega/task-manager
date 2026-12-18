import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Leaf } from 'lucide-react';
import { AuthProvider, useAuth } from './hooks/useAuth.tsx';
import { useTasks } from './hooks/useTasks.ts';
import { AppView, Task, TaskInput } from './types/index.ts';
import { AppLayout } from './layouts/AppLayout.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { TasksPage } from './pages/TasksPage.tsx';
import { FocusModePage } from './pages/FocusModePage.tsx';
import { CalendarPage } from './pages/CalendarPage.tsx';
import { AnalyticsPage } from './pages/AnalyticsPage.tsx';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage.tsx';
import { TaskModal } from './components/TaskModal.tsx';

function WorkspaceApp() {
  const { user, isLoading, logout, updateProfile, changePassword } = useAuth();
  const {
    tasks,
    stats,
    loadingTasks,
    loadingStats,
    error,
    fetchTasks,
    fetchStats,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
  } = useTasks();

  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [calendarDate, setCalendarDate] = useState<string | undefined>(undefined);

  const syncAllData = useCallback(async () => {
    await Promise.all([fetchTasks(), fetchStats()]);
  }, [fetchTasks, fetchStats]);

  useEffect(() => {
    if (user) {
      syncAllData().catch(() => {});
    }
  }, [user, syncAllData]);

  async function handleSaveTask(payload: TaskInput, taskId?: string) {
    if (taskId) {
      await updateTask(taskId, payload);
    } else {
      await createTask(payload);
    }
    await fetchStats();
  }

  async function handleToggleTask(taskId: string) {
    await toggleTask(taskId);
    await fetchStats();
  }

  async function handleDeleteTask(taskId: string) {
    await deleteTask(taskId);
    await fetchStats();
  }

  function openNewTask(defaultDate?: string) {
    setEditingTask(null);
    setModalDefaultDate(defaultDate);
    setModalOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setModalDefaultDate(undefined);
    setModalOpen(true);
  }

  function handleStartFocus(task: Task) {
    setFocusTaskId(task.id);
    setActiveView('focus');
  }

  function handleOpenCalendarDate(dateStr: string) {
    setCalendarDate(dateStr);
    setActiveView('calendar');
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFF5EA] flex flex-col items-center justify-center gap-3 text-[#30351F]">
        <div className="w-11 h-11 rounded-2xl bg-[#30351F] text-[#F5B99B] flex items-center justify-center">
          <Leaf className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-[#806B58]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Opening your workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return authScreen === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthScreen('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthScreen('login')} />
    );
  }

  return (
    <AppLayout
      user={user}
      activeView={activeView}
      onNavigate={(view) => {
        setActiveView(view);
        if (view === 'dashboard' || view === 'analytics') {
          fetchStats().catch(() => {});
        }
        if (view === 'calendar' || view === 'focus') {
          fetchTasks().catch(() => {});
        }
      }}
      onNewTask={() => openNewTask()}
      onLogout={logout}
    >
      {activeView === 'dashboard' && (
        <DashboardPage
          user={user}
          stats={stats}
          allTasks={tasks}
          loading={loadingStats}
          error={error}
          onToggleTask={handleToggleTask}
          onOpenNewTask={() => openNewTask()}
          onStartFocus={handleStartFocus}
          onNavigate={setActiveView}
          onOpenCalendarDate={handleOpenCalendarDate}
        />
      )}

      {activeView === 'tasks' && (
        <TasksPage
          tasks={tasks}
          loading={loadingTasks}
          error={error}
          onFilterChange={fetchTasks}
          onToggleTask={handleToggleTask}
          onEditTask={openEditTask}
          onDeleteTask={handleDeleteTask}
          onFocusTask={handleStartFocus}
          onOpenNewTask={() => openNewTask()}
        />
      )}

      {activeView === 'focus' && (
        <FocusModePage
          tasks={tasks}
          selectedTaskId={focusTaskId}
          onSelectTask={setFocusTaskId}
          onCompleteTask={handleToggleTask}
          onOpenNewTask={() => openNewTask()}
        />
      )}

      {activeView === 'calendar' && (
        <CalendarPage
          tasks={tasks}
          initialSelectedDate={calendarDate}
          onToggleTask={handleToggleTask}
          onEditTask={openEditTask}
          onDeleteTask={handleDeleteTask}
          onFocusTask={handleStartFocus}
          onAddTaskForDate={(dateStr) => openNewTask(dateStr)}
        />
      )}

      {activeView === 'analytics' && <AnalyticsPage stats={stats} loading={loadingStats} />}

      {activeView === 'profile' && (
        <ProfileSettingsPage
          user={user}
          onUpdateProfile={updateProfile}
          onChangePassword={changePassword}
          onLogout={logout}
        />
      )}

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        defaultDate={modalDefaultDate}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceApp />
    </AuthProvider>
  );
}
