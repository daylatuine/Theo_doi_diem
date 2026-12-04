import { FormEvent, useState } from 'react';
import {
  CheckSquare,
  Pencil,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { Course, TaskCategory, WeeklyTask } from '../types/study';

interface WeeklyRoadmapSectionProps {
  tasks: WeeklyTask[];
  courses: Course[];
  onAddTask: (payload: {
    week: number;
    title: string;
    category: TaskCategory;
    courseId?: string;
    dueDate?: string;
  }) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (
    taskId: string,
    updates: Partial<
      Pick<
        WeeklyTask,
        'week' | 'title' | 'category' | 'courseId' | 'dueDate' | 'completed'
      >
    >
  ) => void;
  onDeleteTask: (taskId: string) => void;
}

const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  assignment: 'Bài tập',
  deadline: 'Hạn nộp',
  exam: 'Lịch thi',
  study: 'Ôn tập',
};

export function WeeklyRoadmapSection({
  tasks,
  courses,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
}: WeeklyRoadmapSectionProps) {
  const [selectedWeek, setSelectedWeek] = useState<number | 'all'>(1);
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>(
    'all'
  );

  // New Task Form
  const [taskWeek, setTaskWeek] = useState<number>(1);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('assignment');
  const [taskCourseId, setTaskCourseId] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Edit Task State
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('assignment');
  const [editWeek, setEditWeek] = useState<number>(1);
  const [editCourseId, setEditCourseId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  const handleWeekSelect = (week: number | 'all') => {
    setSelectedWeek(week);
    if (typeof week === 'number') {
      setTaskWeek(week);
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onAddTask({
      week: taskWeek,
      title: taskTitle.trim(),
      category: taskCategory,
      courseId: taskCourseId || undefined,
      dueDate: taskDueDate.trim() || undefined,
    });
    setTaskTitle('');
    setTaskDueDate('');
  };

  const startEditTask = (task: WeeklyTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditWeek(task.week);
    setEditCourseId(task.courseId || '');
    setEditDueDate(task.dueDate || '');
  };

  const handleSaveEdit = (taskId: string) => {
    if (!editTitle.trim()) return;
    onUpdateTask(taskId, {
      title: editTitle.trim(),
      category: editCategory,
      week: editWeek,
      courseId: editCourseId || undefined,
      dueDate: editDueDate.trim() || undefined,
    });
    setEditingTaskId(null);
  };

  const filteredTasks = tasks
    .filter((t) => (selectedWeek === 'all' ? true : t.week === selectedWeek))
    .filter((t) =>
      categoryFilter === 'all' ? true : t.category === categoryFilter
    )
    .sort((a, b) => {
      if (a.week !== b.week) return a.week - b.week;
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.createdAt.localeCompare(b.createdAt);
    });

  const totalCompleted = tasks.filter((t) => t.completed).length;
  const overallPercent =
    tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  const getCourseName = (courseId?: string) => {
    if (!courseId) return null;
    return courses.find((c) => c.id === courseId)?.name ?? null;
  };

  return (
    <div className="space-y-6">
      {/* Week 1 - Week 16 Selector Grid */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Lộ trình học tập 16 tuần
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              Tổng cộng {totalCompleted}/{tasks.length} nhiệm vụ đã hoàn thành ({overallPercent}%)
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleWeekSelect('all')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              selectedWeek === 'all'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Xem tất cả 16 tuần
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {Array.from({ length: 16 }, (_, idx) => {
            const weekNum = idx + 1;
            const weekTasks = tasks.filter((t) => t.week === weekNum);
            const weekDone = weekTasks.filter((t) => t.completed).length;
            const isSelected = selectedWeek === weekNum;
            const allDone = weekTasks.length > 0 && weekDone === weekTasks.length;

            return (
              <button
                key={weekNum}
                type="button"
                onClick={() => handleWeekSelect(weekNum)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50 text-blue-900'
                    : allDone
                    ? 'border-emerald-200 bg-emerald-50/40 text-slate-900 hover:bg-emerald-50'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-semibold font-mono tabular-nums">
                  Tuần {weekNum}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                  {weekTasks.length > 0
                    ? `${weekDone}/${weekTasks.length}`
                    : '0'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Add New Task Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Thêm nhiệm vụ học tập mới
        </h3>
        <form
          onSubmit={handleAddSubmit}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-2">
            <label
              htmlFor="task-week"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Tuần học
            </label>
            <select
              id="task-week"
              value={taskWeek}
              onChange={(e) => setTaskWeek(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            >
              {Array.from({ length: 16 }, (_, idx) => (
                <option key={idx + 1} value={idx + 1}>
                  Tuần {idx + 1}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Nội dung bài tập / hạn nộp / lịch thi
            </label>
            <input
              id="task-title"
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="VD: Nộp báo cáo Lab 2, Thi giữa kỳ Giải tích..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="task-category"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Phân loại
            </label>
            <select
              id="task-category"
              value={taskCategory}
              onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="assignment">Bài tập</option>
              <option value="deadline">Hạn nộp</option>
              <option value="exam">Lịch thi</option>
              <option value="study">Ôn tập</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="task-course"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Môn học (tùy chọn)
            </label>
            <select
              id="task-course"
              value={taskCourseId}
              onChange={(e) => setTaskCourseId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="">Chung</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="task-due"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Hạn / Thời gian
            </label>
            <input
              id="task-due"
              type="text"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              placeholder="VD: Thứ 6, 23:59"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-12 flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm vào Tuần {taskWeek}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Checklist Section */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {selectedWeek === 'all'
              ? 'Danh sách nhiệm vụ (Tuần 1 – Tuần 16)'
              : `Danh sách nhiệm vụ — Tuần ${selectedWeek}`}
          </h3>

          <div
            role="group"
            aria-label="Lọc theo loại nhiệm vụ"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {(
              [
                ['all', 'Tất cả'],
                ['assignment', 'Bài tập'],
                ['deadline', 'Hạn nộp'],
                ['exam', 'Lịch thi'],
                ['study', 'Ôn tập'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  categoryFilter === key
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700">
              {selectedWeek === 'all'
                ? 'Chưa có nhiệm vụ nào được tạo'
                : `Chưa có nhiệm vụ nào trong Tuần ${selectedWeek}`}
            </p>
            <p className="text-xs text-slate-500">
              Sử dụng biểu mẫu phía trên để thêm bài tập, hạn nộp hoặc lịch thi cho tuần học này.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredTasks.map((task) => {
              const linkedCourse = getCourseName(task.courseId);
              const isEditing = editingTaskId === task.id;

              if (isEditing) {
                return (
                  <li key={task.id} className="px-6 py-4 bg-blue-50/30">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                      <select
                        value={editWeek}
                        onChange={(e) => setEditWeek(Number(e.target.value))}
                        className="md:col-span-2 px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md"
                      >
                        {Array.from({ length: 16 }, (_, idx) => (
                          <option key={idx + 1} value={idx + 1}>
                            Tuần {idx + 1}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="md:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) =>
                          setEditCategory(e.target.value as TaskCategory)
                        }
                        className="md:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                      >
                        <option value="assignment">Bài tập</option>
                        <option value="deadline">Hạn nộp</option>
                        <option value="exam">Lịch thi</option>
                        <option value="study">Ôn tập</option>
                      </select>
                      <input
                        type="text"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        placeholder="Hạn / Thời gian"
                        className="md:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                      />
                      <div className="md:col-span-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(task.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTaskId(null)}
                          className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={task.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 p-1 -ml-1 text-blue-700 hover:bg-blue-50 rounded transition-colors shrink-0"
                      aria-label={
                        task.completed
                          ? 'Đánh dấu chưa hoàn thành'
                          : 'Đánh dấu đã hoàn thành'
                      }
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                        <span className="font-mono tabular-nums font-medium text-slate-600">
                          Tuần {task.week}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.category === 'exam'
                              ? 'text-rose-700 font-medium'
                              : task.category === 'deadline'
                              ? 'text-amber-700 font-medium'
                              : 'text-slate-600'
                          }
                        >
                          {TASK_CATEGORY_LABELS[task.category]}
                        </span>
                        {linkedCourse && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{linkedCourse}</span>
                          </>
                        )}
                        {task.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Hạn: {task.dueDate}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditTask(task)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                      title="Sửa nhiệm vụ"
                      aria-label="Sửa nhiệm vụ"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md"
                      title="Xóa nhiệm vụ"
                      aria-label="Xóa nhiệm vụ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
