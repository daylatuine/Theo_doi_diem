import { useCallback, useEffect, useState } from 'react';
import {
  Course,
  GradeItem,
  GradeScale,
  StudentProfile,
  StudyTrackerData,
  TaskCategory,
  WeightCategory,
  WeeklyTask,
} from '../types/study';
import { roundTo2, validateImportedData } from '../utils/gradeCalculations';

const STORAGE_KEY = 'so_tay_theo_doi_hoc_tap_v1';

export const EMPTY_STUDY_DATA: StudyTrackerData = {
  version: 1,
  gradingScale: '10',
  profile: {
    fullName: '',
    className: '',
    studentId: '',
    schoolOrGoal: '',
    updatedAt: '',
  },
  courses: [],
  weeklyTasks: [],
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialData(): StudyTrackerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STUDY_DATA;
    const parsed = JSON.parse(raw);
    const validated = validateImportedData(parsed);
    return validated.ok ? validated.data : EMPTY_STUDY_DATA;
  } catch {
    return EMPTY_STUDY_DATA;
  }
}

export function useStudyStore() {
  const [data, setData] = useState<StudyTrackerData>(loadInitialData);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [data]);

  const setGradingScale = useCallback((scale: GradeScale) => {
    setData((prev) => ({ ...prev, gradingScale: scale }));
  }, []);

  const updateProfile = useCallback((profile: Omit<StudentProfile, 'updatedAt'>) => {
    setData((prev) => ({
      ...prev,
      profile: {
        ...profile,
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const addCourse = useCallback(
    (payload: {
      name: string;
      credits: number;
      targetScale: GradeScale;
      targetGrade: number;
      categories: Array<{ name: string; weight: number }>;
    }): string => {
      const courseId = generateId('course');
      const newCourse: Course = {
        id: courseId,
        name: payload.name.trim(),
        credits: Math.max(0, payload.credits),
        targetScale: payload.targetScale,
        targetGrade: roundTo2(
          Math.max(0, Math.min(payload.targetScale === '4' ? 4 : 10, payload.targetGrade))
        ),
        categories: payload.categories.map((cat) => ({
          id: generateId('cat'),
          name: cat.name.trim(),
          weight: Math.max(0.1, cat.weight),
          grades: [],
        })),
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        courses: [...prev.courses, newCourse],
      }));
      return courseId;
    },
    []
  );

  const updateCourse = useCallback(
    (
      courseId: string,
      updates: Partial<Pick<Course, 'name' | 'credits' | 'targetScale' | 'targetGrade'>>
    ) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId ? { ...course, ...updates } : course
        ),
      }));
    },
    []
  );

  const deleteCourse = useCallback((courseId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.courseId === courseId ? { ...t, courseId: undefined } : t
      ),
    }));
  }, []);

  const addWeightCategory = useCallback(
    (courseId: string, name: string, weight: number) => {
      const newCat: WeightCategory = {
        id: generateId('cat'),
        name: name.trim(),
        weight: Math.max(0.1, weight),
        grades: [],
      };
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId
            ? { ...course, categories: [...course.categories, newCat] }
            : course
        ),
      }));
    },
    []
  );

  const updateWeightCategory = useCallback(
    (courseId: string, categoryId: string, name: string, weight: number) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId
            ? {
                ...course,
                categories: course.categories.map((cat) =>
                  cat.id === categoryId
                    ? { ...cat, name: name.trim(), weight: Math.max(0.1, weight) }
                    : cat
                ),
              }
            : course
        ),
      }));
    },
    []
  );

  const deleteWeightCategory = useCallback((courseId: string, categoryId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((course) =>
        course.id === courseId
          ? {
              ...course,
              categories: course.categories.filter((cat) => cat.id !== categoryId),
            }
          : course
      ),
    }));
  }, []);

  const addGradeItem = useCallback(
    (courseId: string, categoryId: string, title: string, score: number, note?: string) => {
      const newItem: GradeItem = {
        id: generateId('grade'),
        title: title.trim(),
        score: roundTo2(Math.max(0, Math.min(10, score))),
        note: note?.trim() || undefined,
      };
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId
            ? {
                ...course,
                categories: course.categories.map((cat) =>
                  cat.id === categoryId
                    ? { ...cat, grades: [...cat.grades, newItem] }
                    : cat
                ),
              }
            : course
        ),
      }));
    },
    []
  );

  const updateGradeItem = useCallback(
    (
      courseId: string,
      categoryId: string,
      gradeId: string,
      title: string,
      score: number,
      note?: string
    ) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId
            ? {
                ...course,
                categories: course.categories.map((cat) =>
                  cat.id === categoryId
                    ? {
                        ...cat,
                        grades: cat.grades.map((item) =>
                          item.id === gradeId
                            ? {
                                ...item,
                                title: title.trim(),
                                score: roundTo2(Math.max(0, Math.min(10, score))),
                                note: note?.trim() || undefined,
                              }
                            : item
                        ),
                      }
                    : cat
                ),
              }
            : course
        ),
      }));
    },
    []
  );

  const deleteGradeItem = useCallback(
    (courseId: string, categoryId: string, gradeId: string) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === courseId
            ? {
                ...course,
                categories: course.categories.map((cat) =>
                  cat.id === categoryId
                    ? {
                        ...cat,
                        grades: cat.grades.filter((item) => item.id !== gradeId),
                      }
                    : cat
                ),
              }
            : course
        ),
      }));
    },
    []
  );

  const addWeeklyTask = useCallback(
    (payload: {
      week: number;
      title: string;
      category: TaskCategory;
      courseId?: string;
      dueDate?: string;
    }) => {
      const newTask: WeeklyTask = {
        id: generateId('task'),
        week: Math.min(16, Math.max(1, Math.round(payload.week))),
        title: payload.title.trim(),
        category: payload.category,
        courseId: payload.courseId || undefined,
        dueDate: payload.dueDate || undefined,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        weeklyTasks: [...prev.weeklyTasks, newTask],
      }));
    },
    []
  );

  const toggleWeeklyTask = useCallback((taskId: string) => {
    setData((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const updateWeeklyTask = useCallback(
    (
      taskId: string,
      updates: Partial<Pick<WeeklyTask, 'week' | 'title' | 'category' | 'courseId' | 'dueDate' | 'completed'>>
    ) => {
      setData((prev) => ({
        ...prev,
        weeklyTasks: prev.weeklyTasks.map((t) =>
          t.id === taskId ? { ...t, ...updates } : t
        ),
      }));
    },
    []
  );

  const deleteWeeklyTask = useCallback((taskId: string) => {
    setData((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const exportJson = useCallback(() => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const studentSlug = data.profile.studentId
      ? `_${data.profile.studentId.replace(/[^a-zA-Z0-9_-]/g, '')}`
      : '';
    const link = document.createElement('a');
    link.href = url;
    link.download = `so_tay_hoc_tap${studentSlug}_${dateSlug}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [data]);

  const importJson = useCallback(
    (jsonText: string): { ok: true } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(jsonText);
        const result = validateImportedData(parsed);
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        setData(result.data);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại định dạng tệp.' };
      }
    },
    []
  );

  const resetAllData = useCallback(() => {
    setData(EMPTY_STUDY_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  return {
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
  };
}
