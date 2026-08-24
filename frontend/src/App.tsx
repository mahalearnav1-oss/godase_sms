import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentsPage from './pages/admin/StudentsPage';
import StudentDetailsPage from './pages/admin/StudentDetailsPage';
import TeachersPage from './pages/admin/TeachersPage';
import TeacherDetailsPage from './pages/admin/TeacherDetailsPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import CoursesPage from './pages/admin/CoursesPage';
import ClassesPage from './pages/admin/ClassesPage';
import SubjectsPage from './pages/admin/SubjectsPage';
import TeacherAssignmentsPage from './pages/admin/TeacherAssignmentsPage';
import EnrollmentsPage from './pages/admin/EnrollmentsPage';
import AttendancePage from './pages/admin/AttendancePage';
import ExamsPage from './pages/admin/ExamsPage';
import ExamDetailsPage from './pages/admin/ExamDetailsPage';
import ExamMarksPage from './pages/admin/ExamMarksPage';
import TimetablePage from './pages/admin/TimetablePage';
import NoticesPage from './pages/admin/NoticesPage';
import ReportsPage from './pages/admin/ReportsPage';
import SettingsPage from './pages/admin/SettingsPage';
import AdminPlaceholderPage from './pages/admin/AdminPlaceholderPage';
import TeacherPage from './pages/TeacherPage';
import StudentPage from './pages/StudentPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing & Health Verification Route */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication Portal Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students/:id"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StudentDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teachers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TeachersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teachers/:id"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TeacherDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/classes"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ClassesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/subjects"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SubjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teacher-assignments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TeacherAssignmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/enrollments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EnrollmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/attendance"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/exams"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ExamsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/exams/:id"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ExamDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/exams/:id/marks"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ExamMarksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/marks"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ExamMarksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/timetable"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/timetable/week"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notices"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <NoticesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/:module"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPlaceholderPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Teacher Routes */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentPage />
              </ProtectedRoute>
            }
          />

          {/* 403 Forbidden Feedback Route */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
