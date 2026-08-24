/**
 * Grading and Result Evaluation Utility
 * Standardized reusable calculation rules across the backend.
 */

export interface GradeThreshold {
  min: number;
  grade: string;
}

export const DEFAULT_GRADE_THRESHOLDS: GradeThreshold[] = [
  { min: 90, grade: 'A+' },
  { min: 80, grade: 'A' },
  { min: 70, grade: 'B+' },
  { min: 60, grade: 'B' },
  { min: 50, grade: 'C' },
  { min: 40, grade: 'D' },
  { min: 0, grade: 'F' },
];

/**
 * Calculates letter grade based on percentage.
 */
export function calculateGrade(percentage: number): string {
  const normalized = Math.max(0, Math.min(100, percentage));
  for (const threshold of DEFAULT_GRADE_THRESHOLDS) {
    if (normalized >= threshold.min) {
      return threshold.grade;
    }
  }
  return 'F';
}

/**
 * Calculates percentage rounded to 2 decimal places.
 */
export function calculatePercentage(obtained: number, max: number): number {
  if (!max || max <= 0) return 0;
  const pct = (obtained / max) * 100;
  return Number(pct.toFixed(2));
}

/**
 * Evaluates individual subject pass/fail status.
 */
export function determineSubjectStatus(
  marksObtained: number,
  passingMarks: number
): 'PASS' | 'FAIL' {
  return marksObtained >= passingMarks ? 'PASS' : 'FAIL';
}

/**
 * Evaluates overall exam result.
 * A student passes overall ONLY if they have passed all required subjects.
 */
export function determineOverallStatus(
  subjectStatuses: ('PASS' | 'FAIL')[]
): 'PASS' | 'FAIL' {
  if (subjectStatuses.length === 0) return 'FAIL';
  const allPassed = subjectStatuses.every((status) => status === 'PASS');
  return allPassed ? 'PASS' : 'FAIL';
}
