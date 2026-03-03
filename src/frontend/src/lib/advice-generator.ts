import { Course, GradingScale, LetterGrade, CourseImpact } from "@/types/gpa";
import { analyzeCourseImpact, getGradePoints, GRADE_OPTIONS, getCompleteCourses } from "./gpa-calculator";

export function getGenericTips(): string[] {
  return [
    "Focus on high-credit courses - improving grades in courses with more credit units has a greater impact on your CGPA.",
    "Retake failed courses - replacing an F with a passing grade can significantly boost your CGPA.",
    "Attend office hours - professors can provide valuable insights and help clarify difficult concepts.",
    "Form study groups - collaborative learning helps reinforce understanding and identify knowledge gaps.",
    "Start assignments early - procrastination leads to rushed work and lower grades.",
    "Practice active recall - test yourself frequently rather than just re-reading notes.",
    "Manage your time effectively - use a planner to balance coursework, projects, and exam preparation.",
    "Seek tutoring for challenging courses - don't wait until you're failing to get help.",
    "Review feedback on graded work - understand your mistakes to avoid repeating them.",
    "Take care of your physical and mental health - adequate sleep, nutrition, and stress management improve academic performance.",
    "Prioritize courses where you're close to a grade boundary - moving from a B to an A has more impact than C to B if the credit units are similar.",
    "Use all available resources - textbooks, online tutorials, past papers, and professor resources.",
  ];
}

export function generatePersonalizedAdvice(
  courses: Course[],
  scale: GradingScale
): CourseImpact[] {
  // Only analyze complete courses
  const completeCourses = getCompleteCourses(courses);
  
  if (completeCourses.length === 0) return [];

  const impacts: CourseImpact[] = [];

  for (const course of completeCourses) {
    // Skip courses already at max grade
    if (course.grade === "A") continue;

    // Calculate impact of improving to next grade level
    const currentGradeIndex = GRADE_OPTIONS.indexOf(course.grade);
    const nextGrade = GRADE_OPTIONS[currentGradeIndex - 1] as LetterGrade;

    const impact = analyzeCourseImpact(completeCourses, course.id, nextGrade, scale);

    if (impact && impact.increase > 0) {
      impacts.push({
        courseId: course.id,
        courseCode: course.code,
        currentGrade: course.grade,
        suggestedGrade: nextGrade,
        currentGPA: impact.currentGPA,
        projectedGPA: impact.projectedGPA,
        gpaIncrease: impact.increase,
        creditUnits: course.creditUnits,
      });
    }
  }

  // Sort by GPA increase (descending) - highest impact first
  impacts.sort((a, b) => b.gpaIncrease - a.gpaIncrease);

  return impacts;
}

export function getImpactDescription(impact: CourseImpact): string {
  return `Improving ${impact.courseCode} from ${impact.currentGrade} to ${impact.suggestedGrade} would raise your GPA by ${impact.gpaIncrease.toFixed(2)} (from ${impact.currentGPA.toFixed(2)} to ${impact.projectedGPA.toFixed(2)})`;
}
