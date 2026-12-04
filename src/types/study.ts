export type GradeScale = '10' | '4';

export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'F';

export type TaskCategory = 'assignment' | 'deadline' | 'exam' | 'study';

export interface StudentProfile {
  fullName: string;
  className: string;
  studentId: string;
  schoolOrGoal: string;
  updatedAt: string;
}

export interface GradeItem {
  id: string;
  title: string;
  score: number;
  note?: string;
}

export interface WeightCategory {
  id: string;
  name: string;
  weight: number;
  grades: GradeItem[];
}

export interface Course {
  id: string;
  name: string;
  credits: number;
  targetScale: GradeScale;
  targetGrade: number;
  categories: WeightCategory[];
  createdAt: string;
}

export interface WeeklyTask {
  id: string;
  week: number; // 1 to 16
  title: string;
  category: TaskCategory;
  courseId?: string;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface StudyTrackerData {
  version: number;
  gradingScale: GradeScale;
  profile: StudentProfile;
  courses: Course[];
  weeklyTasks: WeeklyTask[];
}

export type AppSection = 'dashboard' | 'profile' | 'courses' | 'roadmap' | 'backup';
