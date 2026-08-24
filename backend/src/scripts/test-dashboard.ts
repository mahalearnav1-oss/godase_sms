const API_URL = 'http://localhost:5000/api';

async function runDashboardTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 3 Admin Dashboard API Test Suite');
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
    // 1. Obtain Tokens for all 3 roles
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

    assert(Boolean(adminToken && teacherToken && studentToken), 'Acquired auth tokens for all test roles');

    // 2. Test Admin Access to GET /api/dashboard/admin
    console.log('\n--- 2. Testing Admin Dashboard Endpoint ---');
    const dashboardRes = await fetch(`${API_URL}/dashboard/admin`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dashboardData: any = await dashboardRes.json();

    assert(
      dashboardRes.status === 200 && dashboardData.success === true,
      'Admin receives 200 OK on GET /api/dashboard/admin'
    );
    assert(
      typeof dashboardData.data?.students === 'number' &&
        typeof dashboardData.data?.teachers === 'number' &&
        typeof dashboardData.data?.courses === 'number' &&
        typeof dashboardData.data?.classes === 'number',
      'Dashboard stats object contains students, teachers, courses, and classes numbers',
      dashboardData.data
    );

    // 3. Test RBAC: Teacher attempting Admin Dashboard
    console.log('\n--- 3. Testing RBAC Access Control ---');
    const teacherAccess = await fetch(`${API_URL}/dashboard/admin`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(
      teacherAccess.status === 403,
      'Teacher accessing Admin Dashboard returns 403 Forbidden'
    );

    // 4. Test RBAC: Student attempting Admin Dashboard
    const studentAccess = await fetch(`${API_URL}/dashboard/admin`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      studentAccess.status === 403,
      'Student accessing Admin Dashboard returns 403 Forbidden'
    );

    // 5. Test Unauthenticated Access
    const unauthAccess = await fetch(`${API_URL}/dashboard/admin`);
    assert(
      unauthAccess.status === 401,
      'Unauthenticated request returns 401 Unauthorized'
    );

    // 6. Test Invalid Token Access
    const invalidTokenAccess = await fetch(`${API_URL}/dashboard/admin`, {
      headers: { Authorization: 'Bearer fake.token.value' },
    });
    assert(
      invalidTokenAccess.status === 401,
      'Invalid token returns 401 Unauthorized'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runDashboardTests();
