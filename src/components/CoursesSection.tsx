import { FormEvent, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Course, GradeScale, WeightCategory } from '../types/study';
import {
  GRADE_CONVERSION_TABLE,
  calculateCategoryAverage,
  calculateCourseMetrics,
} from '../utils/gradeCalculations';

interface CoursesSectionProps {
  courses: Course[];
  globalScale: GradeScale;
  onChangeGlobalScale: (scale: GradeScale) => void;
  showAddModal: boolean;
  onOpenAddModal: () => void;
  onCloseAddModal: () => void;
  onAddCourse: (payload: {
    name: string;
    credits: number;
    targetScale: GradeScale;
    targetGrade: number;
    categories: Array<{ name: string; weight: number }>;
  }) => string;
  onUpdateCourse: (
    courseId: string,
    updates: Partial<Pick<Course, 'name' | 'credits' | 'targetScale' | 'targetGrade'>>
  ) => void;
  onDeleteCourse: (courseId: string) => void;
  onAddCategory: (courseId: string, name: string, weight: number) => void;
  onUpdateCategory: (
    courseId: string,
    categoryId: string,
    name: string,
    weight: number
  ) => void;
  onDeleteCategory: (courseId: string, categoryId: string) => void;
  onAddGradeItem: (
    courseId: string,
    categoryId: string,
    title: string,
    score: number,
    note?: string
  ) => void;
  onUpdateGradeItem: (
    courseId: string,
    categoryId: string,
    gradeId: string,
    title: string,
    score: number,
    note?: string
  ) => void;
  onDeleteGradeItem: (
    courseId: string,
    categoryId: string,
    gradeId: string
  ) => void;
}

interface DraftCategory {
  name: string;
  weight: string;
}

const WEIGHT_TEMPLATES: Record<string, DraftCategory[]> = {
  coeff123: [
    { name: 'Hệ số 1 (Kiểm tra / Bài tập)', weight: '1' },
    { name: 'Hệ số 2 (Giữa kỳ / Thực hành)', weight: '2' },
    { name: 'Hệ số 3 (Thi cuối kỳ)', weight: '3' },
  ],
  percent103060: [
    { name: 'Chuyên cần (10%)', weight: '10' },
    { name: 'Giữa kỳ (30%)', weight: '30' },
    { name: 'Cuối kỳ (60%)', weight: '60' },
  ],
  percent203050: [
    { name: 'Quá trình / Lab (20%)', weight: '20' },
    { name: 'Giữa kỳ (30%)', weight: '30' },
    { name: 'Cuối kỳ (50%)', weight: '50' },
  ],
};

export function CoursesSection({
  courses,
  globalScale,
  onChangeGlobalScale,
  showAddModal,
  onOpenAddModal,
  onCloseAddModal,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddGradeItem,
  onUpdateGradeItem,
  onDeleteGradeItem,
}: CoursesSectionProps) {
  const [expandedCourseIds, setExpandedCourseIds] = useState<Record<string, boolean>>({});
  const [showConversionTable, setShowConversionTable] = useState(false);

  // Add Course Modal State
  const [courseName, setCourseName] = useState('');
  const [courseCredits, setCourseCredits] = useState('3');
  const [courseTargetScale, setCourseTargetScale] = useState<GradeScale>(globalScale);
  const [courseTargetGrade, setCourseTargetGrade] = useState(
    globalScale === '4' ? '3.2' : '8.0'
  );
  const [draftCategories, setDraftCategories] = useState<DraftCategory[]>(
    WEIGHT_TEMPLATES.coeff123
  );

  // Edit Course Inline State
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editCourseName, setEditCourseName] = useState('');
  const [editCourseCredits, setEditCourseCredits] = useState('3');
  const [editCourseScale, setEditCourseScale] = useState<GradeScale>('10');
  const [editCourseTarget, setEditCourseTarget] = useState('8.0');

  // Inline Delete Course Confirm State
  const [confirmDeleteCourseId, setConfirmDeleteCourseId] = useState<string | null>(
    null
  );

  // Add Category State per course
  const [addingCatForCourseId, setAddingCatForCourseId] = useState<string | null>(
    null
  );
  const [newCatName, setNewCatName] = useState('');
  const [newCatWeight, setNewCatWeight] = useState('1');

  // Edit Category State
  const [editingCatKey, setEditingCatKey] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatWeight, setEditCatWeight] = useState('1');

  // Add Grade Item State per category
  const [addingGradeKey, setAddingGradeKey] = useState<string | null>(null);
  const [newGradeTitle, setNewGradeTitle] = useState('');
  const [newGradeScore, setNewGradeScore] = useState('');
  const [newGradeNote, setNewGradeNote] = useState('');

  // Edit Grade Item State
  const [editingGradeKey, setEditingGradeKey] = useState<string | null>(null);
  const [editGradeTitle, setEditGradeTitle] = useState('');
  const [editGradeScore, setEditGradeScore] = useState('');
  const [editGradeNote, setEditGradeNote] = useState('');

  const toggleCourseExpanded = (courseId: string) => {
    setExpandedCourseIds((prev) => ({
      ...prev,
      [courseId]: prev[courseId] === undefined ? false : !prev[courseId],
    }));
  };

  const isCourseExpanded = (courseId: string) => {
    return expandedCourseIds[courseId] ?? true;
  };

  const handleOpenCreateModal = () => {
    setCourseName('');
    setCourseCredits('3');
    setCourseTargetScale(globalScale);
    setCourseTargetGrade(globalScale === '4' ? '3.2' : '8.0');
    setDraftCategories(WEIGHT_TEMPLATES.coeff123);
    onOpenAddModal();
  };

  const handleCreateCourseSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validCategories = draftCategories
      .map((c) => ({
        name: c.name.trim(),
        weight: parseFloat(c.weight),
      }))
      .filter((c) => c.name.length > 0 && !Number.isNaN(c.weight) && c.weight > 0);

    if (!courseName.trim() || validCategories.length === 0) return;

    const parsedCredits = parseFloat(courseCredits);
    const parsedTarget = parseFloat(courseTargetGrade);

    const newId = onAddCourse({
      name: courseName.trim(),
      credits: Number.isNaN(parsedCredits) ? 3 : Math.max(0, parsedCredits),
      targetScale: courseTargetScale,
      targetGrade: Number.isNaN(parsedTarget)
        ? courseTargetScale === '4'
          ? 3.2
          : 8.0
        : parsedTarget,
      categories: validCategories,
    });

    setExpandedCourseIds((prev) => ({ ...prev, [newId]: true }));
    onCloseAddModal();
  };

  const startEditCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setEditCourseName(course.name);
    setEditCourseCredits(String(course.credits));
    setEditCourseScale(course.targetScale);
    setEditCourseTarget(String(course.targetGrade));
  };

  const saveEditCourse = (courseId: string) => {
    const creditsNum = parseFloat(editCourseCredits);
    const targetNum = parseFloat(editCourseTarget);
    if (!editCourseName.trim()) return;
    onUpdateCourse(courseId, {
      name: editCourseName.trim(),
      credits: Number.isNaN(creditsNum) ? 0 : Math.max(0, creditsNum),
      targetScale: editCourseScale,
      targetGrade: Number.isNaN(targetNum)
        ? 0
        : Math.max(0, Math.min(editCourseScale === '4' ? 4 : 10, targetNum)),
    });
    setEditingCourseId(null);
  };

  const toggleCourseTargetScale = (course: Course) => {
    const nextScale: GradeScale = course.targetScale === '10' ? '4' : '10';
    const convertedTarget =
      nextScale === '4'
        ? Math.min(4, Math.round((course.targetGrade / 10) * 4 * 100) / 100)
        : Math.min(10, Math.round((course.targetGrade / 4) * 10 * 100) / 100);
    onUpdateCourse(course.id, {
      targetScale: nextScale,
      targetGrade: convertedTarget,
    });
  };

  const handleAddCategorySubmit = (e: FormEvent, courseId: string) => {
    e.preventDefault();
    const w = parseFloat(newCatWeight);
    if (!newCatName.trim() || Number.isNaN(w) || w <= 0) return;
    onAddCategory(courseId, newCatName.trim(), w);
    setAddingCatForCourseId(null);
    setNewCatName('');
    setNewCatWeight('1');
  };

  const handleSaveCategoryEdit = (courseId: string, catId: string) => {
    const w = parseFloat(editCatWeight);
    if (!editCatName.trim() || Number.isNaN(w) || w <= 0) return;
    onUpdateCategory(courseId, catId, editCatName.trim(), w);
    setEditingCatKey(null);
  };

  const handleAddGradeSubmit = (
    e: FormEvent,
    courseId: string,
    cat: WeightCategory
  ) => {
    e.preventDefault();
    const s = parseFloat(newGradeScore);
    if (!newGradeTitle.trim() || Number.isNaN(s)) return;
    onAddGradeItem(
      courseId,
      cat.id,
      newGradeTitle.trim(),
      Math.max(0, Math.min(10, s)),
      newGradeNote
    );
    setAddingGradeKey(null);
    setNewGradeTitle('');
    setNewGradeScore('');
    setNewGradeNote('');
  };

  const handleSaveGradeEdit = (
    courseId: string,
    catId: string,
    gradeId: string
  ) => {
    const s = parseFloat(editGradeScore);
    if (!editGradeTitle.trim() || Number.isNaN(s)) return;
    onUpdateGradeItem(
      courseId,
      catId,
      gradeId,
      editGradeTitle.trim(),
      Math.max(0, Math.min(10, s)),
      editGradeNote
    );
    setEditingGradeKey(null);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Thang điểm ưu tiên"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onChangeGlobalScale('10')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                globalScale === '10'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ưu tiên Thang 10
            </button>
            <button
              type="button"
              onClick={() => onChangeGlobalScale('4')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                globalScale === '4'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ưu tiên GPA 4.0
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowConversionTable((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-blue-700" />
            <span>Bảng quy đổi A+ – F</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm môn học mới</span>
        </button>
      </div>

      {/* Collapsible Grade Conversion Reference Table */}
      {showConversionTable && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Bảng quy đổi điểm chuẩn (Thang 10 → GPA 4.0 & Điểm chữ)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mọi điểm thành phần nhập theo thang 0–10 và tự động quy đổi sang hệ 4.0 và điểm chữ.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowConversionTable(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
              aria-label="Đóng bảng quy đổi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-medium">
                  <th className="py-2.5 px-6">Khoảng điểm (Thang 10)</th>
                  <th className="py-2.5 px-4 text-center">Điểm chữ</th>
                  <th className="py-2.5 px-4 text-right">Điểm hệ 4.0</th>
                  <th className="py-2.5 px-6">Xếp loại</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {GRADE_CONVERSION_TABLE.map((row) => (
                  <tr key={row.letter} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-6 font-mono tabular-nums text-slate-700">
                      {row.rangeLabel}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-900">
                      {row.letter}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700">
                      {row.gpa4.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-6 text-slate-600">
                      {row.classification}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Course List or Empty State */}
      {courses.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center space-y-3">
          <h3 className="text-base font-semibold text-slate-900">
            Chưa có môn học nào trong sổ tay
          </h3>
          <p className="text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
            Bắt đầu bằng cách nhấn &ldquo;Thêm môn học mới&rdquo; để khai báo tên môn, số tín chỉ, điểm mục tiêu và các nhóm trọng số (hệ số 1, 2, 3 hoặc theo phần trăm).
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm môn học đầu tiên</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {courses.map((course) => {
            const metrics = calculateCourseMetrics(course);
            const expanded = isCourseExpanded(course.id);
            const isEditingThisCourse = editingCourseId === course.id;

            return (
              <section
                key={course.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                {/* Course Header */}
                <div className="px-6 py-5 border-b border-slate-100">
                  {isEditingThisCourse ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                      <div className="md:col-span-4">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Tên môn học
                        </label>
                        <input
                          type="text"
                          value={editCourseName}
                          onChange={(e) => setEditCourseName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Số tín chỉ
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={editCourseCredits}
                          onChange={(e) => setEditCourseCredits(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Thang mục tiêu
                        </label>
                        <select
                          value={editCourseScale}
                          onChange={(e) =>
                            setEditCourseScale(e.target.value as GradeScale)
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                        >
                          <option value="10">Thang 10</option>
                          <option value="4">Thang 4.0</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Điểm mục tiêu
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={editCourseScale === '4' ? 4 : 10}
                          step="0.1"
                          value={editCourseTarget}
                          onChange={(e) => setEditCourseTarget(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div className="md:col-span-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditCourse(course.id)}
                          className="px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCourseId(null)}
                          className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleCourseExpanded(course.id)}
                          className="mt-0.5 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors shrink-0"
                          aria-expanded={expanded}
                          aria-label={expanded ? 'Thu gọn môn học' : 'Mở rộng môn học'}
                        >
                          {expanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate">
                            {course.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 mt-1">
                            <span className="font-mono tabular-nums text-slate-700 font-medium">
                              {course.credits} tín chỉ
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Mục tiêu:{' '}
                              <span className="font-mono tabular-nums font-semibold text-slate-800">
                                {course.targetGrade.toFixed(
                                  course.targetScale === '4' ? 2 : 1
                                )}
                              </span>{' '}
                              ({course.targetScale === '4' ? 'GPA 4.0' : 'Thang 10'})
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleCourseTargetScale(course)}
                              className="text-blue-700 hover:underline font-medium"
                            >
                              Đổi sang {course.targetScale === '10' ? '4.0' : '10'}
                            </button>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Đã nhập {metrics.weightCoveragePercent}% trọng số
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Course Live Scores & Actions */}
                      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-5">
                        <div className="flex items-center gap-5">
                          <div className="text-right">
                            <div className="text-xs text-slate-500">Thang 10</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                              {metrics.average10 !== null
                                ? metrics.average10.toFixed(2)
                                : '—'}
                            </div>
                          </div>
                          <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                          <div className="text-right">
                            <div className="text-xs text-slate-500">GPA 4.0</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-blue-700">
                              {metrics.gpa4 !== null
                                ? metrics.gpa4.toFixed(2)
                                : '—'}
                            </div>
                          </div>
                          <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                          <div className="text-right min-w-[56px]">
                            <div className="text-xs text-slate-500">Điểm chữ</div>
                            <div className="text-lg font-bold font-mono text-slate-900">
                              {metrics.letter ?? '—'}
                            </div>
                          </div>
                          {metrics.meetsTarget !== null && (
                            <div className="text-right hidden sm:block">
                              <div className="text-xs text-slate-500">Trạng thái</div>
                              <div
                                className={`text-xs font-semibold mt-0.5 ${
                                  metrics.meetsTarget
                                    ? 'text-emerald-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                {metrics.meetsTarget
                                  ? 'Đạt mục tiêu'
                                  : 'Chưa đạt mục tiêu'}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditCourse(course)}
                            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Sửa thông tin môn học"
                            aria-label="Sửa thông tin môn học"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {confirmDeleteCourseId === course.id ? (
                            <div className="flex items-center gap-1.5 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCourse(course.id);
                                  setConfirmDeleteCourseId(null);
                                }}
                                className="text-xs font-semibold text-rose-700 hover:underline whitespace-nowrap"
                              >
                                Xác nhận xóa
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCourseId(null)}
                                className="text-xs text-slate-500 hover:text-slate-800 whitespace-nowrap"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCourseId(course.id)}
                              className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Xóa môn học"
                              aria-label="Xóa môn học"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expanded Weight Categories & Individual Grade Entries */}
                {expanded && (
                  <div className="divide-y divide-slate-100">
                    {course.categories.length === 0 ? (
                      <div className="px-6 py-8 text-center text-sm text-slate-500">
                        Môn học này chưa có nhóm trọng số nào. Hãy thêm nhóm trọng số bên dưới.
                      </div>
                    ) : (
                      course.categories.map((cat) => {
                        const catAvg = calculateCategoryAverage(cat);
                        const weightPercent =
                          metrics.totalConfiguredWeight > 0
                            ? Math.round(
                                (cat.weight / metrics.totalConfiguredWeight) * 1000
                              ) / 10
                            : 0;
                        const catKey = `${course.id}_${cat.id}`;
                        const isEditingCat = editingCatKey === catKey;
                        const isAddingGrade = addingGradeKey === catKey;

                        return (
                          <div key={cat.id} className="px-6 py-5 bg-white">
                            {/* Category Header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                              {isEditingCat ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    value={editCatName}
                                    onChange={(e) => setEditCatName(e.target.value)}
                                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                                    placeholder="Tên nhóm trọng số"
                                  />
                                  <input
                                    type="number"
                                    min="0.1"
                                    step="0.1"
                                    value={editCatWeight}
                                    onChange={(e) => setEditCatWeight(e.target.value)}
                                    className="w-24 px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                                    placeholder="Trọng số"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSaveCategoryEdit(course.id, cat.id)
                                    }
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                                  >
                                    Lưu
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCatKey(null)}
                                    className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              ) : (
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                  <h4 className="text-sm font-semibold text-slate-900">
                                    {cat.name}
                                  </h4>
                                  <span className="text-slate-300" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                                    Trọng số {cat.weight} ({weightPercent}%)
                                  </span>
                                  <span className="text-slate-300" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="text-xs font-medium text-blue-700 font-mono tabular-nums">
                                    ĐTB nhóm:{' '}
                                    {catAvg !== null ? catAvg.toFixed(2) : 'Chưa có'}
                                  </span>
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingGradeKey(catKey);
                                    setNewGradeTitle(
                                      `Cột điểm ${cat.grades.length + 1}`
                                    );
                                    setNewGradeScore('');
                                    setNewGradeNote('');
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Thêm cột điểm</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCatKey(catKey);
                                    setEditCatName(cat.name);
                                    setEditCatWeight(String(cat.weight));
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                                  title="Sửa nhóm trọng số"
                                  aria-label="Sửa nhóm trọng số"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeleteCategory(course.id, cat.id)
                                  }
                                  className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md"
                                  title="Xóa nhóm trọng số"
                                  aria-label="Xóa nhóm trọng số"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Individual Grade Entries Table */}
                            {cat.grades.length > 0 ? (
                              <div className="border border-slate-200 rounded-lg overflow-hidden">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                                      <th className="py-2 px-4">Tên cột điểm</th>
                                      <th className="py-2 px-4">Ghi chú</th>
                                      <th className="py-2 px-4 text-right">
                                        Điểm (0–10)
                                      </th>
                                      <th className="py-2 px-4 text-right w-24">
                                        Thao tác
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {cat.grades.map((item) => {
                                      const gradeKey = `${catKey}_${item.id}`;
                                      const isEditingThisGrade =
                                        editingGradeKey === gradeKey;

                                      if (isEditingThisGrade) {
                                        return (
                                          <tr key={item.id} className="bg-blue-50/30">
                                            <td className="py-2 px-3">
                                              <input
                                                type="text"
                                                value={editGradeTitle}
                                                onChange={(e) =>
                                                  setEditGradeTitle(e.target.value)
                                                }
                                                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                                              />
                                            </td>
                                            <td className="py-2 px-3">
                                              <input
                                                type="text"
                                                value={editGradeNote}
                                                onChange={(e) =>
                                                  setEditGradeNote(e.target.value)
                                                }
                                                placeholder="Ghi chú..."
                                                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                                              />
                                            </td>
                                            <td className="py-2 px-3 text-right">
                                              <input
                                                type="number"
                                                min="0"
                                                max="10"
                                                step="0.01"
                                                value={editGradeScore}
                                                onChange={(e) =>
                                                  setEditGradeScore(e.target.value)
                                                }
                                                className="w-20 px-2.5 py-1.5 text-xs font-mono text-right border border-slate-300 rounded-md bg-white"
                                              />
                                            </td>
                                            <td className="py-2 px-3 text-right">
                                              <div className="inline-flex items-center gap-1.5">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleSaveGradeEdit(
                                                      course.id,
                                                      cat.id,
                                                      item.id
                                                    )
                                                  }
                                                  className="text-xs font-semibold text-blue-700 hover:underline"
                                                >
                                                  Lưu
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setEditingGradeKey(null)
                                                  }
                                                  className="text-xs text-slate-500 hover:text-slate-800"
                                                >
                                                  Hủy
                                                </button>
                                              </div>
                                            </td>
                                          </tr>
                                        );
                                      }

                                      return (
                                        <tr
                                          key={item.id}
                                          className="hover:bg-slate-50/70"
                                        >
                                          <td className="py-2.5 px-4 font-medium text-slate-900">
                                            {item.title}
                                          </td>
                                          <td className="py-2.5 px-4 text-slate-500">
                                            {item.note || '—'}
                                          </td>
                                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                                            {item.score.toFixed(2)}
                                          </td>
                                          <td className="py-2.5 px-4 text-right">
                                            <div className="inline-flex items-center gap-1">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditingGradeKey(gradeKey);
                                                  setEditGradeTitle(item.title);
                                                  setEditGradeScore(
                                                    String(item.score)
                                                  );
                                                  setEditGradeNote(item.note || '');
                                                }}
                                                className="p-1 text-slate-400 hover:text-slate-700 rounded"
                                                title="Sửa điểm"
                                                aria-label="Sửa điểm"
                                              >
                                                <Pencil className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  onDeleteGradeItem(
                                                    course.id,
                                                    cat.id,
                                                    item.id
                                                  )
                                                }
                                                className="p-1 text-slate-400 hover:text-rose-700 rounded"
                                                title="Xóa cột điểm"
                                                aria-label="Xóa cột điểm"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              !isAddingGrade && (
                                <p className="text-xs text-slate-400 italic">
                                  Chưa có cột điểm nào trong nhóm này. Nhấn &ldquo;Thêm cột điểm&rdquo; để nhập (VD: Quiz 1, Quiz 2, Bài tập 1...).
                                </p>
                              )
                            )}

                            {/* Inline Add Grade Form */}
                            {isAddingGrade && (
                              <form
                                onSubmit={(e) =>
                                  handleAddGradeSubmit(e, course.id, cat)
                                }
                                className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                              >
                                <div className="sm:col-span-4">
                                  <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Tên cột điểm
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={newGradeTitle}
                                    onChange={(e) =>
                                      setNewGradeTitle(e.target.value)
                                    }
                                    placeholder="VD: Quiz 1, Bài tập 1"
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Điểm (0–10)
                                  </label>
                                  <input
                                    type="number"
                                    required
                                    min="0"
                                    max="10"
                                    step="0.01"
                                    value={newGradeScore}
                                    onChange={(e) =>
                                      setNewGradeScore(e.target.value)
                                    }
                                    placeholder="8.5"
                                    className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                                  />
                                </div>
                                <div className="sm:col-span-3">
                                  <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Ghi chú (tùy chọn)
                                  </label>
                                  <input
                                    type="text"
                                    value={newGradeNote}
                                    onChange={(e) =>
                                      setNewGradeNote(e.target.value)
                                    }
                                    placeholder="VD: Chương 1–2"
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                                  />
                                </div>
                                <div className="sm:col-span-3 flex items-center gap-2">
                                  <button
                                    type="submit"
                                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
                                  >
                                    Lưu điểm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setAddingGradeKey(null)}
                                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md whitespace-nowrap"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })
                    )}

                    {/* Add New Weight Category Bar */}
                    <div className="px-6 py-3.5 bg-slate-50/50">
                      {addingCatForCourseId === course.id ? (
                        <form
                          onSubmit={(e) => handleAddCategorySubmit(e, course.id)}
                          className="flex flex-wrap items-end gap-3"
                        >
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Tên nhóm trọng số
                            </label>
                            <input
                              type="text"
                              required
                              value={newCatName}
                              onChange={(e) => setNewCatName(e.target.value)}
                              placeholder="VD: Hệ số 2 / Thực hành"
                              className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Trọng số / Hệ số
                            </label>
                            <input
                              type="number"
                              required
                              min="0.1"
                              step="0.1"
                              value={newCatWeight}
                              onChange={(e) => setNewCatWeight(e.target.value)}
                              className="w-28 px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                          >
                            Thêm nhóm
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddingCatForCourseId(null)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                          >
                            Hủy
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAddingCatForCourseId(course.id);
                            setNewCatName('');
                            setNewCatWeight('1');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm nhóm trọng số / hệ số cho môn này</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Add Course Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-course-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3
                  id="add-course-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Thêm môn học mới
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thiết lập tên môn, số tín chỉ, điểm mục tiêu và cấu trúc nhóm trọng số.
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseAddModal}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCourseSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label
                    htmlFor="new-course-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Tên môn học <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="new-course-name"
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="VD: Cấu trúc dữ liệu & Giải thuật"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-course-credits"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Số tín chỉ
                  </label>
                  <input
                    id="new-course-credits"
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={courseCredits}
                    onChange={(e) => setCourseCredits(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-course-scale"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Thang mục tiêu
                  </label>
                  <select
                    id="new-course-scale"
                    value={courseTargetScale}
                    onChange={(e) => {
                      const next = e.target.value as GradeScale;
                      setCourseTargetScale(next);
                      setCourseTargetGrade(next === '4' ? '3.2' : '8.0');
                    }}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="10">Thang 10</option>
                    <option value="4">Thang 4.0</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-course-target"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Điểm mục tiêu
                  </label>
                  <input
                    id="new-course-target"
                    type="number"
                    min="0"
                    max={courseTargetScale === '4' ? 4 : 10}
                    step="0.1"
                    required
                    value={courseTargetGrade}
                    onChange={(e) => setCourseTargetGrade(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Weight Categories Setup */}
              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Cấu trúc nhóm trọng số / hệ số
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftCategories(WEIGHT_TEMPLATES.coeff123)
                      }
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                    >
                      Mẫu Hệ số 1 · 2 · 3
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftCategories(WEIGHT_TEMPLATES.percent103060)
                      }
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                    >
                      Mẫu 10% · 30% · 60%
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftCategories(WEIGHT_TEMPLATES.percent203050)
                      }
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                    >
                      Mẫu 20% · 30% · 50%
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {draftCategories.map((cat, index) => (
                    <div key={index} className="flex items-center gap-2.5">
                      <input
                        type="text"
                        required
                        value={cat.name}
                        onChange={(e) => {
                          const updated = [...draftCategories];
                          updated[index] = { ...cat, name: e.target.value };
                          setDraftCategories(updated);
                        }}
                        placeholder="Tên nhóm (VD: Hệ số 1 / Giữa kỳ)"
                        className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      <input
                        type="number"
                        required
                        min="0.1"
                        step="0.1"
                        value={cat.weight}
                        onChange={(e) => {
                          const updated = [...draftCategories];
                          updated[index] = { ...cat, weight: e.target.value };
                          setDraftCategories(updated);
                        }}
                        placeholder="Trọng số"
                        className="w-28 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {draftCategories.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftCategories(
                              draftCategories.filter((_, i) => i !== index)
                            )
                          }
                          className="p-2 text-slate-400 hover:text-rose-700 rounded-md"
                          aria-label="Xóa nhóm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDraftCategories([
                      ...draftCategories,
                      {
                        name: `Nhóm điểm ${draftCategories.length + 1}`,
                        weight: '1',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm nhóm trọng số</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Tạo môn học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
