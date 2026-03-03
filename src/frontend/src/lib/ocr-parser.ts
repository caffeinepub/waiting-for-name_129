import { Course, LetterGrade, GradingScale } from "@/types/gpa";

export interface OCRContext {
  gradingScale: GradingScale;
  institutionName?: string;
  documentType?: string;
}

export interface ParsedCourse {
  code: string;
  creditUnits: number;
  grade: LetterGrade;
  confidence: number;
}

/**
 * Extract text from file (PDF or image)
 * Note: OCR functionality requires tesseract.js and pdfjs-dist dependencies
 */
export async function extractText(file: File): Promise<string> {
  throw new Error("OCR feature requires additional dependencies. Please use manual course entry or JSON import.");
}

/**
 * Parse extracted text to detect courses
 */
export function parseCourses(text: string, context: OCRContext): ParsedCourse[] {
  console.warn("OCR parsing not available");
  return [];
}

/**
 * Convert parsed courses to Course objects
 */
export function convertToAppCourses(parsedCourses: ParsedCourse[]): Course[] {
  return parsedCourses.map((parsed) => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    code: parsed.code,
    creditUnits: parsed.creditUnits,
    grade: parsed.grade,
  }));
}
