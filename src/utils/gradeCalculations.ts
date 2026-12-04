import {
  Course,
  GradeScale,
  LetterGrade,
  StudyTrackerData,
  WeightCategory,
} from '../types/study';

export interface GradeConversionRow {
  minScore10: number;
  maxScore10: number;
  rangeLabel: string;
  letter: LetterGrade;
  gpa4: number;
  classification: string;
}

export const GRADE_CONVERSION_TABLE: GradeConversionRow[] = [
  { minScore10: 9.0, maxScore10: 10.0, rangeLabel: '9.0 – 10.0', letter: 'A+', gpa4: 4.0, classification: 'Xuất sắc' },
  { minScore10: 8.5, maxScore10: 8.99, rangeLabel: '8.5 – 8.99', letter: 'A', gpa4: 4.0, classification: 'Giỏi' },
  { minScore10: 8.0, maxScore10: 8.49, rangeLabel: '8.0 – 8.49', letter: 'B+', gpa4: 3.5, classification: 'Khá giỏi' },
  { minScore10: 7.0, maxScore10: 7.99, rangeLabel: '7.0 – 7.99', letter: 'B', gpa4: 3.0, classification: 'Khá' },
  { minScore10: 6.5, maxScore10: 6.99, rangeLabel: '6.5 – 6.99', letter: 'C+', gpa4: 2.5, classification: 'Trung bình khá' },
  { minScore10: 5.5, maxScore10: 6.49, rangeLabel: '5.5 – 6.49', letter: 'C', gpa4: 2.0, classification: 'Trung bình' },
  { minScore10: 5.0, maxScore10: 5.49, rangeLabel: '5.0 – 5.49', letter: 'D+', gpa4: 1.5, classification: 'Trung bình yếu' },
  { minScore10: 4.0, maxScore10: 4.99, rangeLabel: '4.0 – 4.99', letter: 'D', gpa4: 1.0, classification: 'Đạt' },
  { minScore10: 0.0, maxScore10: 3.99, rangeLabel: '< 4.0', letter: 'F', gpa4: 0.0, classification: 'Không đạt' },
];

export interface CourseCalculationResult {
  hasGrades: boolean;
  average10: number | null;
  gpa4: number | null;
  letter: LetterGrade | null;
  classification: string | null;
  totalConfiguredWeight: number;
  gradedWeight: number;
  weightCoveragePercent: number;
  meetsTarget: boolean | null;
  targetEquivalent10: number;
  targetEquivalent4: number;
}

export function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateCategoryAverage(category: WeightCategory): number | null {
  if (!category.grades || category.grades.length === 0) {
    return null;
  }
  const sum = category.grades.reduce((acc, item) => acc + item.score, 0);
  return roundTo2(sum / category.grades.length);
}

export function convert10To4AndLetter(score10: number): {
  gpa4: number;
  letter: LetterGrade;
  classification: string;
} {
  const normalized = roundTo2(Math.max(0, Math.min(10, score10)));
  for (const row of GRADE_CONVERSION_TABLE) {
    if (normalized >= row.minScore10) {
      return {
        gpa4: row.gpa4,
        letter: row.letter,
        classification: row.classification,
      };
    }
  }
  return { gpa4: 0.0, letter: 'F', classification: 'Không đạt' };
}

export function convertTargetToBothScales(
  targetGrade: number,
  targetScale: GradeScale
): { target10: number; target4: number } {
  if (targetScale === '4') {
    const clamped4 = Math.max(0, Math.min(4, targetGrade));
    // Approximate minimum 10-point threshold corresponding to 4.0 target
    let approx10 = 4.0;
    if (clamped4 >= 4.0) approx10 = 8.5;
    else if (clamped4 >= 3.5) approx10 = 8.0;
    else if (clamped4 >= 3.0) approx10 = 7.0;
    else if (clamped4 >= 2.5) approx10 = 6.5;
    else if (clamped4 >= 2.0) approx10 = 5.5;
    else if (clamped4 >= 1.5) approx10 = 5.0;
    else if (clamped4 >= 1.0) approx10 = 4.0;
    else approx10 = roundTo2((clamped4 / 4.0) * 10);

    return {
      target10: approx10,
      target4: roundTo2(clamped4),
    };
  }

  const clamped10 = Math.max(0, Math.min(10, targetGrade));
  const converted = convert10To4AndLetter(clamped10);
  return {
    target10: roundTo2(clamped10),
    target4: converted.gpa4,
  };
}

export function calculateCourseMetrics(course: Course): CourseCalculationResult {
  const totalConfiguredWeight = course.categories.reduce(
    (sum, cat) => sum + (cat.weight > 0 ? cat.weight : 0),
    0
  );

  let weightedSum = 0;
  let gradedWeight = 0;

  for (const cat of course.categories) {
    if (cat.weight <= 0) continue;
    const catAvg = calculateCategoryAverage(cat);
    if (catAvg !== null) {
      weightedSum += catAvg * cat.weight;
      gradedWeight += cat.weight;
    }
  }

  const { target10, target4 } = convertTargetToBothScales(
    course.targetGrade,
    course.targetScale
  );

  if (gradedWeight === 0) {
    return {
      hasGrades: false,
      average10: null,
      gpa4: null,
      letter: null,
      classification: null,
      totalConfiguredWeight,
      gradedWeight: 0,
      weightCoveragePercent: 0,
      meetsTarget: null,
      targetEquivalent10: target10,
      targetEquivalent4: target4,
    };
  }

  const average10 = roundTo2(weightedSum / gradedWeight);
  const { gpa4, letter, classification } = convert10To4AndLetter(average10);
  const weightCoveragePercent =
    totalConfiguredWeight > 0
      ? Math.min(100, Math.round((gradedWeight / totalConfiguredWeight) * 100))
      : 0;

  const meetsTarget =
    course.targetScale === '4'
      ? gpa4 >= roundTo2(course.targetGrade)
      : average10 >= roundTo2(course.targetGrade);

  return {
    hasGrades: true,
    average10,
    gpa4,
    letter,
    classification,
    totalConfiguredWeight,
    gradedWeight,
    weightCoveragePercent,
    meetsTarget,
    targetEquivalent10: target10,
    targetEquivalent4: target4,
  };
}

export interface CumulativeStats {
  totalCourses: number;
  gradedCoursesCount: number;
  totalCredits: number;
  gradedCredits: number;
  gpa10: number | null;
  gpa4: number | null;
}

export function calculateCumulativeStats(courses: Course[]): CumulativeStats {
  let totalCredits = 0;
  let gradedCredits = 0;
  let weightedSum10 = 0;
  let weightedSum4 = 0;
  let gradedCoursesCount = 0;

  for (const course of courses) {
    const credits = Math.max(0, course.credits);
    totalCredits += credits;

    const metrics = calculateCourseMetrics(course);
    if (metrics.hasGrades && metrics.average10 !== null && metrics.gpa4 !== null) {
      gradedCoursesCount += 1;
      const effectiveCredits = credits > 0 ? credits : 1;
      gradedCredits += credits;
      weightedSum10 += metrics.average10 * effectiveCredits;
      weightedSum4 += metrics.gpa4 * effectiveCredits;
    }
  }

  const totalEffectiveGradedCredits = courses.reduce((acc, course) => {
    const metrics = calculateCourseMetrics(course);
    if (!metrics.hasGrades) return acc;
    return acc + (course.credits > 0 ? course.credits : 1);
  }, 0);

  return {
    totalCourses: courses.length,
    gradedCoursesCount,
    totalCredits,
    gradedCredits,
    gpa10:
      totalEffectiveGradedCredits > 0
        ? roundTo2(weightedSum10 / totalEffectiveGradedCredits)
        : null,
    gpa4:
      totalEffectiveGradedCredits > 0
        ? roundTo2(weightedSum4 / totalEffectiveGradedCredits)
        : null,
  };
}

export function validateImportedData(
  raw: unknown
): { ok: true; data: StudyTrackerData } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Tệp JSON không đúng định dạng đối tượng.' };
  }

  const obj = raw as Record<string, unknown>;

  if (!obj.profile || typeof obj.profile !== 'object') {
    return { ok: false, error: 'Thiếu thông tin hồ sơ sinh viên (profile) trong tệp JSON.' };
  }
  if (!Array.isArray(obj.courses)) {
    return { ok: false, error: 'Thiếu danh sách môn học (courses) hợp lệ trong tệp JSON.' };
  }
  if (!Array.isArray(obj.weeklyTasks)) {
    return { ok: false, error: 'Thiếu danh sách nhiệm vụ tuần (weeklyTasks) hợp lệ trong tệp JSON.' };
  }

  const p = obj.profile as Record<string, unknown>;
  const gradingScale: GradeScale = obj.gradingScale === '4' ? '4' : '10';

  const sanitizedCourses: Course[] = obj.courses
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .map((c, idx) => {
      const targetScale: GradeScale = c.targetScale === '4' ? '4' : '10';
      const rawCategories = Array.isArray(c.categories) ? c.categories : [];
      const categories: WeightCategory[] = rawCategories
        .filter((cat): cat is Record<string, unknown> => Boolean(cat && typeof cat === 'object'))
        .map((cat, cIdx) => {
          const rawGrades = Array.isArray(cat.grades) ? cat.grades : [];
          return {
            id: typeof cat.id === 'string' && cat.id ? cat.id : `cat_${idx}_${cIdx}_${Date.now()}`,
            name: typeof cat.name === 'string' && cat.name.trim() ? cat.name.trim() : `Nhóm điểm ${cIdx + 1}`,
            weight: typeof cat.weight === 'number' && cat.weight > 0 ? cat.weight : 1,
            grades: rawGrades
              .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
              .map((g, gIdx) => ({
                id: typeof g.id === 'string' && g.id ? g.id : `grade_${idx}_${cIdx}_${gIdx}_${Date.now()}`,
                title: typeof g.title === 'string' && g.title.trim() ? g.title.trim() : `Cột điểm ${gIdx + 1}`,
                score:
                  typeof g.score === 'number' && !Number.isNaN(g.score)
                    ? roundTo2(Math.max(0, Math.min(10, g.score)))
                    : 0,
                note: typeof g.note === 'string' ? g.note : undefined,
              })),
          };
        });

      return {
        id: typeof c.id === 'string' && c.id ? c.id : `course_${idx}_${Date.now()}`,
        name: typeof c.name === 'string' && c.name.trim() ? c.name.trim() : `Môn học ${idx + 1}`,
        credits: typeof c.credits === 'number' && c.credits >= 0 ? c.credits : 3,
        targetScale,
        targetGrade:
          typeof c.targetGrade === 'number' && !Number.isNaN(c.targetGrade)
            ? roundTo2(Math.max(0, Math.min(targetScale === '4' ? 4 : 10, c.targetGrade)))
            : targetScale === '4'
            ? 3.2
            : 8.0,
        categories,
        createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
      };
    });

  const validTaskCategories = new Set(['assignment', 'deadline', 'exam', 'study']);
  const sanitizedTasks = obj.weeklyTasks
    .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    .map((t, idx) => ({
      id: typeof t.id === 'string' && t.id ? t.id : `task_${idx}_${Date.now()}`,
      week:
        typeof t.week === 'number' && t.week >= 1 && t.week <= 16
          ? Math.round(t.week)
          : 1,
      title: typeof t.title === 'string' && t.title.trim() ? t.title.trim() : `Nhiệm vụ ${idx + 1}`,
      category:
        typeof t.category === 'string' && validTaskCategories.has(t.category)
          ? (t.category as StudyTrackerData['weeklyTasks'][number]['category'])
          : 'study',
      courseId: typeof t.courseId === 'string' && t.courseId ? t.courseId : undefined,
      dueDate: typeof t.dueDate === 'string' ? t.dueDate : undefined,
      completed: Boolean(t.completed),
      createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
    }));

  return {
    ok: true,
    data: {
      version: typeof obj.version === 'number' ? obj.version : 1,
      gradingScale,
      profile: {
        fullName: typeof p.fullName === 'string' ? p.fullName : '',
        className: typeof p.className === 'string' ? p.className : '',
        studentId: typeof p.studentId === 'string' ? p.studentId : '',
        schoolOrGoal: typeof p.schoolOrGoal === 'string' ? p.schoolOrGoal : '',
        updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : '',
      },
      courses: sanitizedCourses,
      weeklyTasks: sanitizedTasks,
    },
  };
}
