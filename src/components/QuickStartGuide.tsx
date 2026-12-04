import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
} from 'lucide-react';
import { AppSection, StudyTrackerData } from '../types/study';

interface QuickStartGuideProps {
  data: StudyTrackerData;
  onNavigate: (section: AppSection) => void;
  onOpenAddCourse: () => void;
}

export function QuickStartGuide({
  data,
  onNavigate,
  onOpenAddCourse,
}: QuickStartGuideProps) {
  const [collapsed, setCollapsed] = useState(false);

  const step1Done = Boolean(
    data.profile.fullName.trim() && data.profile.studentId.trim()
  );
  const step2Done = data.courses.length > 0;
  const step3Done = data.courses.some((course) =>
    course.categories.some((cat) => cat.grades.length > 0)
  );
  const step4Done = data.weeklyTasks.length > 0;

  const completedSteps = [step1Done, step2Done, step3Done, step4Done].filter(
    Boolean
  ).length;

  const steps = [
    {
      number: '01',
      title: 'Thiết lập hồ sơ cá nhân',
      description:
        'Nhập Họ và tên, Lớp, Mã số sinh viên và Trường / Mục tiêu học tập để cá nhân hóa sổ tay.',
      done: step1Done,
      actionLabel: step1Done ? 'Xem hồ sơ' : 'Thiết lập ngay',
      onAction: () => onNavigate('profile'),
    },
    {
      number: '02',
      title: 'Chọn thang điểm & Thêm môn học',
      description:
        'Chọn thang điểm mục tiêu (Thang 10 hoặc GPA 4.0) và tạo danh sách môn học kèm số tín chỉ.',
      done: step2Done,
      actionLabel: step2Done ? 'Quản lý môn học' : 'Thêm môn học',
      onAction: () => {
        if (!step2Done) {
          onOpenAddCourse();
        } else {
          onNavigate('courses');
        }
      },
    },
    {
      number: '03',
      title: 'Nhập điểm theo nhóm trọng số',
      description:
        'Tạo nhóm trọng số (VD: Hệ số 1, 2, 3 hoặc Chuyên cần 10%, Giữa kỳ 30%, Cuối kỳ 60%) và thêm nhiều cột điểm lẻ trong mỗi nhóm.',
      done: step3Done,
      actionLabel: 'Nhập điểm số',
      onAction: () => onNavigate('courses'),
    },
    {
      number: '04',
      title: 'Theo dõi Tuần 1–16 & Sao lưu JSON',
      description:
        'Lập danh sách bài tập, hạn nộp, lịch thi từ Tuần 1 đến Tuần 16 và sử dụng Xuất/Nhập JSON để lưu trữ an toàn.',
      done: step4Done,
      actionLabel: 'Mở lộ trình tuần',
      onAction: () => onNavigate('roadmap'),
    },
  ];

  return (
    <section
      aria-label="Hướng dẫn bắt đầu nhanh"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Hướng dẫn bắt đầu nhanh
            </h2>
            <span className="text-xs text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-blue-700 font-mono tabular-nums">
              Đã hoàn thành {completedSteps}/4 bước
            </span>
          </div>
          {!collapsed && (
            <p className="text-sm text-slate-600 mt-1">
              Sổ tay khởi đầu hoàn toàn trống để bạn tự xây dựng dữ liệu học tập của riêng mình theo 4 bước dưới đây.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors whitespace-nowrap shrink-0"
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <>
              <span>Mở hướng dẫn</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>Thu gọn</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {steps.map((step) => (
            <div
              key={step.number}
              className="p-5 flex flex-col justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold font-mono tabular-nums text-blue-700">
                    Bước {step.number}
                  </span>
                  {step.done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Đã xong</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Circle className="w-3.5 h-3.5" />
                      <span>Chưa thiết lập</span>
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={step.onAction}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
