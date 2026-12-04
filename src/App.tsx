/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Database,
  Download,
  LayoutDashboard,
  Menu,
  Plus,
  User,
  X,
} from 'lucide-react';
import { BackupSection } from './components/BackupSection';
import { CoursesSection } from './components/CoursesSection';
import { DashboardView } from './components/DashboardView';
import { ProfileSection } from './components/ProfileSection';
import { WeeklyRoadmapSection } from './components/WeeklyRoadmapSection';
import { useStudyStore } from './hooks/useStudyStore';
import { AppSection } from './types/study';

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    subtitle: 'Bảng điều khiển & hướng dẫn',
    icon: LayoutDashboard,
  },
  {
    id: 'profile',
    label: 'Hồ sơ cá nhân',
    subtitle: 'Thông tin sinh viên',
    icon: User,
  },
  {
    id: 'courses',
    label: 'Môn học & Điểm số',
    subtitle: 'Trọng số & quy đổi GPA',
    icon: BookOpen,
  },
  {
    id: 'roadmap',
    label: 'Lộ trình 16 tuần',
    subtitle: 'Bài tập, hạn nộp & lịch thi',
    icon: CalendarDays,
  },
  {
    id: 'backup',
    label: 'Sao lưu & JSON',
    subtitle: 'Xuất và khôi phục dữ liệu',
    icon: Database,
  },
];

export default function App() {
  const {
    data,
    setGradingScale,
    updateProfile,
    addCourse,
    updateCourse,
    deleteCourse,
    addWeightCategory,
    updateWeightCategory,
    deleteWeightCategory,
    addGradeItem,
    updateGradeItem,
    deleteGradeItem,
    addWeeklyTask,
    toggleWeeklyTask,
    updateWeeklyTask,
    deleteWeeklyTask,
    exportJson,
    importJson,
    resetAllData,
  } = useStudyStore();

  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const handleOpenAddCourse = () => {
    setActiveSection('courses');
    setShowAddCourseModal(true);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-6 py-5 border-b border-slate-100">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('dashboard');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap block"
          >
            Sổ Tay Học Tập
          </a>
        </div>

        <nav
          aria-label="Điều hướng chính"
          className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <span className="text-sm whitespace-nowrap truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="px-2">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {data.profile.fullName || 'Sinh viên mới'}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 truncate font-mono tabular-nums">
              {data.profile.studentId
                ? `MSSV: ${data.profile.studentId}`
                : 'Chưa thiết lập hồ sơ'}
            </div>
          </div>

          <button
            type="button"
            onClick={exportJson}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-blue-700" />
            <span>Xuất sao lưu JSON</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">
                Sổ Tay Học Tập
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-left transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
                aria-label="Mở menu điều hướng"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOpenAddCourse}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm môn học</span>
              </button>
            </div>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              data={data}
              onChangeScale={setGradingScale}
              onNavigate={handleNavigate}
              onOpenAddCourse={handleOpenAddCourse}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileSection profile={data.profile} onSave={updateProfile} />
          )}

          {activeSection === 'courses' && (
            <CoursesSection
              courses={data.courses}
              globalScale={data.gradingScale}
              onChangeGlobalScale={setGradingScale}
              showAddModal={showAddCourseModal}
              onOpenAddModal={() => setShowAddCourseModal(true)}
              onCloseAddModal={() => setShowAddCourseModal(false)}
              onAddCourse={addCourse}
              onUpdateCourse={updateCourse}
              onDeleteCourse={deleteCourse}
              onAddCategory={addWeightCategory}
              onUpdateCategory={updateWeightCategory}
              onDeleteCategory={deleteWeightCategory}
              onAddGradeItem={addGradeItem}
              onUpdateGradeItem={updateGradeItem}
              onDeleteGradeItem={deleteGradeItem}
            />
          )}

          {activeSection === 'roadmap' && (
            <WeeklyRoadmapSection
              tasks={data.weeklyTasks}
              courses={data.courses}
              onAddTask={addWeeklyTask}
              onToggleTask={toggleWeeklyTask}
              onUpdateTask={updateWeeklyTask}
              onDeleteTask={deleteWeeklyTask}
            />
          )}

          {activeSection === 'backup' && (
            <BackupSection
              data={data}
              onExportJson={exportJson}
              onImportJson={importJson}
              onResetAllData={resetAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
