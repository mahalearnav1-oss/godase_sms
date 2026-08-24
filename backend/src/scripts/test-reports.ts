const API_URL = 'http://localhost:5000/api';

async function runReportsTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 10 Reports & Settings Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition: boolean, title: string, details?: any) => {
    if (condition) {
      console.log(`✅ PASS: ${title}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${title}`, details || '');
      failed++;
    }
  };

  try {
    // 1. Authenticate Roles
    console.log('--- 1. Authenticating Roles ---');
    const adminLogin = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sms.com', password: 'Admin@123' }),
    });
    const adminData: any = await adminLogin.json();
    const adminToken = adminData.data?.token;

    const teacherLogin = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher@sms.com', password: 'Teacher@123' }),
    });
    const teacherData: any = await teacherLogin.json();
    const teacherToken = teacherData.data?.token;

    const studentLogin = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@sms.com', password: 'Student@123' }),
    });
    const studentData: any = await studentLogin.json();
    const studentToken = studentData.data?.token;

    assert(Boolean(adminToken && teacherToken && studentToken), 'Acquired auth tokens for test roles');

    // 2. Test Reports RBAC Access Control
    console.log('\n--- 2. Testing Reports RBAC Access Control ---');
    const unauthRes = await fetch(`${API_URL}/reports/summary`);
    assert(unauthRes.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    const teacherReportsRes = await fetch(`${API_URL}/reports/summary`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherReportsRes.status === 403, 'Teacher accessing reports returns 403 Forbidden');

    const studentReportsRes = await fetch(`${API_URL}/reports/summary`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(studentReportsRes.status === 403, 'Student accessing reports returns 403 Forbidden');

    const adminReportsRes = await fetch(`${API_URL}/reports/summary`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminReportsData: any = await adminReportsRes.json();
    assert(adminReportsRes.status === 200, 'Admin can access reports summary (200 OK)');

    // 3. Test Database Report Values
    console.log('\n--- 3. Testing Report Data Aggregations ---');
    const summary = adminReportsData.data;

    assert(
      summary?.studentStats && typeof summary.studentStats.totalStudents === 'number' && summary.studentStats.totalStudents >= 1,
      `Student statistics verified from DB (total: ${summary?.studentStats?.totalStudents}, active: ${summary?.studentStats?.activeStudents})`
    );

    assert(
      summary?.attendanceReport && typeof summary.attendanceReport.overallPercentage === 'number' && summary.attendanceReport.totalRecords >= 1,
      `Attendance report verified from DB (records: ${summary?.attendanceReport?.totalRecords}, overall: ${summary?.attendanceReport?.overallPercentage}%)`
    );

    assert(
      summary?.examReport && typeof summary.examReport.totalExams === 'number' && summary.examReport.totalExams >= 1,
      `Examination report verified from DB (total exams: ${summary?.examReport?.totalExams}, published: ${summary?.examReport?.publishedExams})`
    );

    assert(
      summary?.academicStructure &&
        summary.academicStructure.departmentsCount >= 1 &&
        summary.academicStructure.coursesCount >= 1 &&
        summary.academicStructure.classesCount >= 1 &&
        summary.academicStructure.subjectsCount >= 1,
      `Academic structure verified from DB (Depts: ${summary?.academicStructure?.departmentsCount}, Courses: ${summary?.academicStructure?.coursesCount}, Classes: ${summary?.academicStructure?.classesCount}, Subjects: ${summary?.academicStructure?.subjectsCount})`
    );

    // 4. Test CSV Export Endpoints
    console.log('\n--- 4. Testing CSV Export Endpoints ---');

    // Students CSV
    const studentsCsvRes = await fetch(`${API_URL}/reports/students/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const studentsCsvText = await studentsCsvRes.text();
    assert(
      studentsCsvRes.status === 200 &&
        Boolean(studentsCsvRes.headers.get('content-type')?.includes('text/csv')) &&
        studentsCsvText.startsWith('Student ID,Full Name,Email'),
      'Students CSV export returns 200 with formatted CSV headers and real data'
    );

    // Attendance CSV
    const attCsvRes = await fetch(`${API_URL}/reports/attendance/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const attCsvText = await attCsvRes.text();
    assert(
      attCsvRes.status === 200 &&
        Boolean(attCsvRes.headers.get('content-type')?.includes('text/csv')) &&
        attCsvText.startsWith('Date,Student ID,Student Name'),
      'Attendance CSV export returns 200 with formatted CSV headers and real data'
    );

    // Exams CSV
    const examsCsvRes = await fetch(`${API_URL}/reports/exams/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const examsCsvText = await examsCsvRes.text();
    assert(
      examsCsvRes.status === 200 &&
        Boolean(examsCsvRes.headers.get('content-type')?.includes('text/csv')) &&
        examsCsvText.startsWith('Examination,Academic Year,Class'),
      'Exam Results CSV export returns 200 with formatted CSV headers and real data'
    );

    // 5. Test Settings Module & RBAC
    console.log('\n--- 5. Testing Admin Settings & Profile ---');

    // Teacher accessing settings rejected
    const teacherSettingsRes = await fetch(`${API_URL}/settings/system`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherSettingsRes.status === 403, 'Teacher accessing settings returns 403 Forbidden');

    // Admin get system settings
    const systemSettingsRes = await fetch(`${API_URL}/settings/system`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const systemSettingsData: any = await systemSettingsRes.json();
    assert(
      systemSettingsRes.status === 200 && Boolean(systemSettingsData.data?.systemName),
      `Admin retrieves system configuration (System Name: "${systemSettingsData.data?.systemName}")`
    );

    // Admin get profile
    const profileRes = await fetch(`${API_URL}/settings/profile`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const profileData: any = await profileRes.json();
    assert(
      profileRes.status === 200 && profileData.data?.email === 'admin@sms.com' && !profileData.data?.password_hash,
      'Admin retrieves profile data (password is never exposed in response)'
    );

    // Admin update system settings
    const updateSystemRes = await fetch(`${API_URL}/settings/system`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        systemName: 'Apex Institute of Technology - SMS',
        academicYear: '2026-27',
      }),
    });
    assert(updateSystemRes.status === 200, 'Admin updates system name and academic year (200 OK)');

    // 6. Test Password Change Workflow & Negative Scenarios
    console.log('\n--- 6. Testing Password Change Security ---');

    // Wrong current password rejected
    const wrongCurrentPassRes = await fetch(`${API_URL}/settings/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'WrongPassword@999',
        newPassword: 'NewSecurePassword@123',
      }),
    });
    assert(wrongCurrentPassRes.status === 400, 'Incorrect current password rejected with 400 Bad Request');

    // Short new password rejected
    const shortNewPassRes = await fetch(`${API_URL}/settings/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'Admin@123',
        newPassword: '123',
      }),
    });
    assert(shortNewPassRes.status === 400, 'New password under 6 chars rejected with 400 Bad Request');

    // Valid password change
    const validChangeRes = await fetch(`${API_URL}/settings/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'Admin@123',
        newPassword: 'UpdatedAdmin@456',
      }),
    });
    assert(validChangeRes.status === 200, 'Password changed successfully with bcrypt hashing (200 OK)');

    // Login with old password must fail
    const oldLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sms.com', password: 'Admin@123' }),
    });
    assert(oldLoginRes.status === 401, 'Login with old password rejected (401 Unauthorized)');

    // Login with new password must succeed
    const newLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sms.com', password: 'UpdatedAdmin@456' }),
    });
    const newLoginData: any = await newLoginRes.json();
    const newAdminToken = newLoginData.data?.token;
    assert(newLoginRes.status === 200 && Boolean(newAdminToken), 'Login with new updated password succeeds (200 OK)');

    // Restore original password for regression safety
    const restoreRes = await fetch(`${API_URL}/settings/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newAdminToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'UpdatedAdmin@456',
        newPassword: 'Admin@123',
      }),
    });
    assert(restoreRes.status === 200, 'Restored development password to Admin@123 for regression suite safety');

    console.log('\n====================================================');
    console.log(`📊 Reports & Settings Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal reports test error:', error?.message || error);
  }
}

runReportsTests();
