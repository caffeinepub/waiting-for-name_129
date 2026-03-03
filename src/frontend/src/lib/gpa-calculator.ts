import { Course, GradingScale, GPAData, LetterGrade } from "@/types/gpa";

const GRADE_POINTS_5_0: Record<LetterGrade, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0,
};

const GRADE_POINTS_4_0: Record<LetterGrade, number> = {
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  E: 0.5,
  F: 0,
};

export function getGradePoints(
  grade: LetterGrade,
  scale: GradingScale
): number {
  return scale === "5.0" ? GRADE_POINTS_5_0[grade] : GRADE_POINTS_4_0[grade];
}

function getClassification5_0(gpa: number): {
  name: string;
  color: string;
} {
  if (gpa >= 4.5)
    return { name: "First Class", color: "text-gpa-first bg-gpa-first/10" };
  if (gpa >= 3.5)
    return {
      name: "Second Class Upper",
      color: "text-gpa-secondUpper bg-gpa-secondUpper/10",
    };
  if (gpa >= 2.4)
    return {
      name: "Second Class Lower",
      color: "text-gpa-secondLower bg-gpa-secondLower/10",
    };
  if (gpa >= 1.5)
    return { name: "Third Class", color: "text-gpa-third bg-gpa-third/10" };
  return { name: "Pass", color: "text-gpa-pass bg-gpa-pass/10" };
}

function getClassification4_0(gpa: number): {
  name: string;
  color: string;
} {
  if (gpa >= 3.5)
    return {
      name: "First Class / Distinction",
      color: "text-gpa-first bg-gpa-first/10",
    };
  if (gpa >= 3.0)
    return {
      name: "Second Class Upper",
      color: "text-gpa-secondUpper bg-gpa-secondUpper/10",
    };
  if (gpa >= 2.4)
    return {
      name: "Second Class Lower",
      color: "text-gpa-secondLower bg-gpa-secondLower/10",
    };
  if (gpa >= 1.5)
    return { name: "Third Class", color: "text-gpa-third bg-gpa-third/10" };
  if (gpa >= 1.0)
    return { name: "Pass", color: "text-gpa-pass bg-gpa-pass/10" };
  return { name: "Fail", color: "text-gpa-fail bg-gpa-fail/10" };
}

export function calculateGPA(
  courses: Course[],
  scale: GradingScale
): GPAData {
  // Only calculate with complete courses
  const completeCourses = getCompleteCourses(courses);
  
  if (completeCourses.length === 0) {
    return {
      gpa: 0,
      totalUnits: 0,
      totalGradePoints: 0,
      classification: "N/A",
      classificationColor: "text-muted-foreground bg-muted",
    };
  }

  let totalGradePoints = 0;
  let totalUnits = 0;

  for (const course of completeCourses) {
    const gradePoints = getGradePoints(course.grade, scale);
    totalGradePoints += gradePoints * course.creditUnits;
    totalUnits += course.creditUnits;
  }

  const gpa = totalUnits > 0 ? totalGradePoints / totalUnits : 0;
  const classification =
    scale === "5.0" ? getClassification5_0(gpa) : getClassification4_0(gpa);

  return {
    gpa: Number(gpa.toFixed(2)),
    totalUnits,
    totalGradePoints: Number(totalGradePoints.toFixed(2)),
    classification: classification.name,
    classificationColor: classification.color,
  };
}

export const GRADE_OPTIONS: LetterGrade[] = ["A", "B", "C", "D", "E", "F"];

// Filter out incomplete courses (missing code, units, or grade)
export function getCompleteCourses(courses: Course[]): Array<Course & { grade: LetterGrade }> {
  return courses.filter(
    (c): c is Course & { grade: LetterGrade } => 
      c.code !== "" && 
      c.code.trim() !== "" && 
      c.creditUnits > 0 && 
      c.grade !== "" && 
      GRADE_OPTIONS.includes(c.grade as LetterGrade)
  );
}

// Calculate GPA for a single semester
export function calculateSemesterGPA(
  courses: Course[],
  scale: GradingScale
): GPAData {
  return calculateGPA(courses, scale);
}

// Calculate cumulative GPA across multiple semesters
export function calculateCGPA(
  semesters: { courses: Course[] }[],
  scale: GradingScale
): GPAData {
  const allCourses = semesters.flatMap((sem) => sem.courses);
  return calculateGPA(allCourses, scale);
}

// Calculate minimum GPA needed in upcoming semester to reach target CGPA
export function calculateRequiredGPA(
  currentCGPA: number,
  currentUnits: number,
  targetCGPA: number,
  plannedUnits: number
): number | null {
  if (plannedUnits <= 0) return null;
  if (targetCGPA < 0) return null;

  // Formula: (currentCGPA × currentUnits) + (requiredGPA × plannedUnits) = targetCGPA × (currentUnits + plannedUnits)
  // Solve for requiredGPA:
  const requiredGPA =
    (targetCGPA * (currentUnits + plannedUnits) - currentCGPA * currentUnits) /
    plannedUnits;

  return Number(requiredGPA.toFixed(2));
}

// Calculate projected CGPA with planned courses
export function calculateProjectedCGPA(
  currentCGPA: number,
  currentUnits: number,
  plannedCourses: { creditUnits: number; grade?: LetterGrade }[],
  scale: GradingScale
): number | null {
  const validPlannedCourses = plannedCourses.filter((c) => c.grade);
  if (validPlannedCourses.length === 0) return null;

  let plannedGradePoints = 0;
  let plannedUnits = 0;

  for (const course of validPlannedCourses) {
    if (course.grade) {
      const gradePoints = getGradePoints(course.grade, scale);
      plannedGradePoints += gradePoints * course.creditUnits;
      plannedUnits += course.creditUnits;
    }
  }

  if (plannedUnits === 0) return null;

  const totalGradePoints = currentCGPA * currentUnits + plannedGradePoints;
  const totalUnits = currentUnits + plannedUnits;

  return Number((totalGradePoints / totalUnits).toFixed(2));
}

// Analyze the impact of improving a specific course's grade
export function analyzeCourseImpact(
  allCourses: Course[],
  targetCourseId: string,
  newGrade: LetterGrade,
  scale: GradingScale
): { currentGPA: number; projectedGPA: number; increase: number } | null {
  const targetCourse = allCourses.find((c) => c.id === targetCourseId);
  if (!targetCourse) return null;

  const currentGPA = calculateGPA(allCourses, scale).gpa;

  // Calculate GPA with improved grade
  const updatedCourses = allCourses.map((c) =>
    c.id === targetCourseId ? { ...c, grade: newGrade } : c
  );
  const projectedGPA = calculateGPA(updatedCourses, scale).gpa;

  return {
    currentGPA,
    projectedGPA,
    increase: Number((projectedGPA - currentGPA).toFixed(2)),
  };
}
