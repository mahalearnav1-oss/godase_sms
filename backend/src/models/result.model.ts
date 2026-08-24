export interface SubjectResult {
  subjectId: number;
  subject: string;
  subjectCode: string;
  marks: number;
  maxMarks: number;
  passingMarks: number;
  percentage: number;
  grade: string;
  status: 'PASS' | 'FAIL';
  remarks?: string | null;
}

export interface StudentResultSummary {
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  status: 'PASS' | 'FAIL';
  totalSubjects: number;
  passedSubjects: number;
  failedSubjects: number;
}

export interface StudentExamResult {
  student: {
    id: number;
    studentNumber: string;
    fullName: string;
  };
  exam: {
    id: number;
    name: string;
    academicYear: string;
    examType: string;
    status: string;
    class: {
      id: number;
      name: string;
      division: string;
      semester: number;
    };
  };
  subjects: SubjectResult[];
  summary: StudentResultSummary;
}

export interface ResultSummaryMetrics {
  totalStudents: number;
  passed: number;
  failed: number;
  averagePercentage: number;
  highestPercentage: number;
  lowestPercentage: number;
}
