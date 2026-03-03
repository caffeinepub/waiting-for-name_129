export type LetterGrade = "A" | "B" | "C" | "D" | "E" | "F";
export type GradingScale = "5.0" | "4.0";
export type AppMode = "single" | "multi";

export interface Course {
  id: string;
  code: string;
  creditUnits: number;
  grade: LetterGrade | "";
}

export interface GPAData {
  gpa: number;
  totalUnits: number;
  totalGradePoints: number;
  classification: string;
  classificationColor: string;
}

export interface GradeOption {
  letter: LetterGrade;
  points5: number;
  points4: number;
}

export interface Semester {
  id: string;
  name: string;
  courses: Course[];
}

export interface PlannedCourse {
  id: string;
  code: string;
  creditUnits: number;
  grade?: LetterGrade;
}

export interface CourseImpact {
  courseId: string;
  courseCode: string;
  currentGrade: LetterGrade;
  suggestedGrade: LetterGrade;
  currentGPA: number;
  projectedGPA: number;
  gpaIncrease: number;
  creditUnits: number;
}
