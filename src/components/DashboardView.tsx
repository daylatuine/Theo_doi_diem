import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Plus,
  UserCheck,
} from 'lucide-react';
import { AppSection, GradeScale, StudyTrackerData } from '../types/study';
import {
  calculateCourseMetrics,
  calculateCumulativeStats,
} from '../utils/gradeCalculations';
import { QuickStartGuide } from './QuickStartGuide';

interface DashboardViewProps {
  data: StudyTrackerData;
  onChangeScale: (scale: GradeScale) => void;
  onNavigate: (section: AppSection) => void;
  onOpenAddCourse: () => void;
}

export function DashboardView({
  data,
  onChangeScale,
  onNavigate,
  onOpenAddCourse,
}: DashboardViewProps) {
  const cumulative = calculateCumulativeStats(data.courses);
  const totalTasks = data.weeklyTasks.length;
  const completedTasks = data.weeklyTasks.filter((t) => t.completed).length;
  const taskCompletionPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const hasProfile = Boolean(
    data.profile.fullName.trim() ||
      data.profile.studentId.trim() ||
      data.profile.className.trim()
  );

  const displayedGpa =
    data.gradingScale === '4' ? cumulative.gpa4 : cumulative.gpa10;

  const weekSummary = Array.from({ length: 16 }, (_, idx) => {
    const weekNumber = idx + 1;
    const tasksInWeek = data.weeklyTasks.filter((t) => t.week === weekNumber);
    const doneInWeek = tasksInWeek.filter((t) => t.completed).length;
    return {
      weekNumber,
      total: tasksInWeek.length,
      done: doneInWeek,
      percent:
        tasksInWeek.length > 0
          ? Math.round((doneInWeek / tasksInWeek.length) * 100)
          : 0,
    };
  });

  return (
    <div className="space-y-6">
      {/* Quick Start / Step-by-Step Guide */}
      <QuickStartGuide
        data={data}
        onNavigate={onNavigate}
        onOpenAddCourse={onOpenAddCourse}
      />

      {/* Profile Summary Strip or Prompt */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          {hasProfile ? (
            <>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                <span>Hồ sơ sinh viên</span>
                {data.profile.studentId && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-700 font-medium">
                      MSSV: {data.profile.studentId}
                    </span>
                  </>
                )}
                {data.profile.className && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-700 font-medium">
                      Lớp: {data.profile.className}
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-lg font-bold text-slate-900 truncate">
                {data.profile.fullName || 'Chưa nhập họ tên'}
              </h2>
              {data.profile.schoolOrGoal && (
                <p className="text-sm text-slate-600">
                  {data.profile.schoolOrGoal}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-slate-500">
                Hồ sơ sinh viên
              </p>
              <h2 className="text-base font-semibold text-slate-900">
                Chưa có thông tin cá nhân
              </h2>
              <p className="text-sm text-slate-600">
                Hãy điền Họ tên, Lớp, Mã số sinh viên và mục tiêu học tập để bắt đầu sổ tay của bạn.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Chọn thang điểm hiển thị"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onChangeScale('10')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                data.gradingScale === '10'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Thang điểm 10
            </button>
            <button
              type="button"
              onClick={() => onChangeScale('4')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                data.gradingScale === '4'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GPA Thang 4.0
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-700" />
            <span>{hasProfile ? 'Chỉnh sửa hồ sơ' : 'Thiết lập hồ sơ'}</span>
          </button>
        </div>
      </section>

      {/* Primary KPI Analytics Row */}
      <section
        aria-label="Chỉ số học tập tổng hợp"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Total Courses */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-600">
              Tổng số môn học
            </span>
            <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
              {cumulative.totalCourses}
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
              {cumulative.totalCredits} tín chỉ đã đăng ký · {cumulative.gradedCoursesCount} môn đã có điểm
            </p>
          </div>
        </div>

        {/* Cumulative GPA */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-600">
              GPA tích lũy ({data.gradingScale === '4' ? 'Thang 4.0' : 'Thang 10'})
            </span>
            <GraduationCap className="w-4 h-4 text-blue-700 shrink-0" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tabular-nums text-blue-700">
              {displayedGpa !== null
                ? displayedGpa.toFixed(2)
                : '—'}
              <span className="text-base font-medium text-slate-400 ml-1">
                / {data.gradingScale === '4' ? '4.00' : '10.00'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
              {cumulative.gpa10 !== null && cumulative.gpa4 !== null
                ? `Quy đổi: ${cumulative.gpa10.toFixed(2)} (thang 10) · ${cumulative.gpa4.toFixed(2)} (thang 4.0)`
                : 'Chưa có điểm thành phần để tính GPA'}
            </p>
          </div>
        </div>

        {/* Task Completion % */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-600">
              Hoàn thành nhiệm vụ tuần
            </span>
            <CalendarCheck className="w-4 h-4 text-blue-700 shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                {taskCompletionPercent}%
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {completedTasks}/{totalTasks} nhiệm vụ
              </span>
            </div>
            <div
              className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3"
              role="progressbar"
              aria-valuenow={taskCompletionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${taskCompletionPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Course Overview & 16-Week Progress Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Course Grade Summary Table */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Bảng điểm tổng hợp các môn học
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tự động tính trung bình thang 10, quy đổi GPA 4.0 và điểm chữ
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddCourse}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm môn học</span>
            </button>
          </div>

          {data.courses.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                Chưa có môn học nào được tạo
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Thêm môn học đầu tiên với số tín chỉ, mục tiêu điểm và cấu trúc trọng số (hệ số hoặc phần trăm) để bắt đầu theo dõi kết quả.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenAddCourse}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm môn học đầu tiên</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 bg-slate-50/50">
                    <th className="py-3 px-6">Môn học</th>
                    <th className="py-3 px-3 text-right">TC</th>
                    <th className="py-3 px-3 text-right">Thang 10</th>
                    <th className="py-3 px-3 text-right">GPA 4.0</th>
                    <th className="py-3 px-3 text-center">Điểm chữ</th>
                    <th className="py-3 px-6 text-right">Mục tiêu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.courses.map((course) => {
                    const metrics = calculateCourseMetrics(course);
                    return (
                      <tr
                        key={course.id}
                        onClick={() => onNavigate('courses')}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-6 font-medium text-slate-900">
                          <div className="truncate max-w-[200px]">
                            {course.name}
                          </div>
                          <div className="text-xs text-slate-400 font-normal">
                            {course.categories.length} nhóm trọng số ·{' '}
                            <span className="font-mono tabular-nums">
                              {metrics.weightCoveragePercent}%
                            </span>{' '}
                            đã nhập
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                          {course.credits}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {metrics.average10 !== null
                            ? metrics.average10.toFixed(2)
                            : '—'}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-blue-700">
                          {metrics.gpa4 !== null ? metrics.gpa4.toFixed(2) : '—'}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-900">
                          {metrics.letter ?? '—'}
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono tabular-nums text-xs">
                          <span className="text-slate-600">
                            {course.targetGrade.toFixed(
                              course.targetScale === '4' ? 2 : 1
                            )}{' '}
                            ({course.targetScale === '4' ? '4.0' : '10'})
                          </span>
                          {metrics.meetsTarget !== null && (
                            <div
                              className={
                                metrics.meetsTarget
                                  ? 'text-emerald-700 font-medium'
                                  : 'text-amber-700 font-medium'
                              }
                            >
                              {metrics.meetsTarget ? 'Đạt mục tiêu' : 'Chưa đạt'}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {data.courses.length > 0 && (
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/40 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>Nhập điểm chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* 16-Week Progress Overview */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Tiến độ lộ trình 16 tuần
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tình trạng bài tập, hạn nộp và lịch thi theo từng tuần
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Chi tiết</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-4 gap-2.5">
              {weekSummary.map((w) => {
                const isDoneAll = w.total > 0 && w.done === w.total;
                const hasTasks = w.total > 0;
                return (
                  <button
                    key={w.weekNumber}
                    type="button"
                    onClick={() => onNavigate('roadmap')}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      isDoneAll
                        ? 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                        : hasTasks
                        ? 'border-blue-200 bg-blue-50/40 hover:bg-blue-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 font-mono tabular-nums">
                      Tuần {w.weekNumber}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                      {w.total > 0 ? `${w.done}/${w.total} xong` : 'Trống'}
                    </div>
                  </button>
                );
              })}
            </div>

            {totalTasks === 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-500 mb-2.5">
                  Chưa có nhiệm vụ nào trong lộ trình 16 tuần.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo nhiệm vụ tuần đầu tiên</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
