import api from './api';
import { ConsolidatedReportsSummary, ReportFilters } from '../types/report';

export const reportService = {
  getSummary: async (params?: ReportFilters): Promise<ConsolidatedReportsSummary> => {
    const res = await api.get('/reports/summary', { params });
    return res.data.data;
  },

  exportStudentsCsv: async (): Promise<void> => {
    const res = await api.get('/reports/students/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `students_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  exportAttendanceCsv: async (params?: ReportFilters): Promise<void> => {
    const res = await api.get('/reports/attendance/export', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  exportExamsCsv: async (params?: ReportFilters): Promise<void> => {
    const res = await api.get('/reports/exams/export', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `exam_results_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
