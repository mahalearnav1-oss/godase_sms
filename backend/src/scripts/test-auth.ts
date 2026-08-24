const API_URL = 'http://localhost:5000/api';

async function runAuthTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 2 Authentication & RBAC Test Suite');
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
    // 1. Test Admin Login
    console.log('--- 1. Testing Login Endpoints ---');
    const adminLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sms.com', password: 'Admin@123' }),
    });
    const adminLoginData: any = await adminLoginRes.json();
    assert(
      adminLoginRes.status === 200 &&
        adminLoginData.success === true &&
        adminLoginData.data.user.role === 'admin' &&
        !!adminLoginData.data.token,
      'Admin Login Returns 200, JWT token, and role=admin'
    );
    assert(
      !('password' in adminLoginData.data.user) &&
        !('password_hash' in adminLoginData.data.user),
      'Admin Login does NOT expose password or password_hash'
    );
    const adminToken = adminLoginData.data.token;

    // 2. Test Teacher Login
    const teacherLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher@sms.com', password: 'Teacher@123' }),
    });
    const teacherLoginData: any = await teacherLoginRes.json();
    assert(
      teacherLoginRes.status === 200 &&
        teacherLoginData.success === true &&
        teacherLoginData.data.user.role === 'teacher' &&
        !!teacherLoginData.data.token,
      'Teacher Login Returns 200, JWT token, and role=teacher'
    );
    const teacherToken = teacherLoginData.data.token;

    // 3. Test Student Login
    const studentLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@sms.com', password: 'Student@123' }),
    });
    const studentLoginData: any = await studentLoginRes.json();
    assert(
      studentLoginRes.status === 200 &&
        studentLoginData.success === true &&
        studentLoginData.data.user.role === 'student' &&
        !!studentLoginData.data.token,
      'Student Login Returns 200, JWT token, and role=student'
    );
    const studentToken = studentLoginData.data.token;

    // 4. Test Invalid Credentials (Wrong Password)
    console.log('\n--- 2. Testing Negative Login Scenarios ---');
    const wrongPassRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sms.com', password: 'WrongPassword@999' }),
    });
    const wrongPassData: any = await wrongPassRes.json();
    assert(
      wrongPassRes.status === 401 && wrongPassData.success === false,
      'Wrong password returns 401 Unauthorized'
    );

    // 5. Test Non-existent Email
    const nonExistentRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent@sms.com', password: 'Password123!' }),
    });
    const nonExistentData: any = await nonExistentRes.json();
    assert(
      nonExistentRes.status === 401 &&
        nonExistentData.message === 'Invalid email or password',
      'Non-existent email returns generic 401 Unauthorized'
    );

    // 6. Test Missing Fields
    const missingRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' }),
    });
    assert(
      missingRes.status === 400,
      'Missing email/password returns 400 Bad Request'
    );

    // 7. Test Current User Profile (`GET /api/auth/me`)
    console.log('\n--- 3. Testing GET /api/auth/me ---');
    const meRes = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const meData: any = await meRes.json();
    assert(
      meRes.status === 200 &&
        meData.data.user.email === 'admin@sms.com' &&
        meData.data.user.role === 'admin',
      'GET /api/auth/me returns authenticated user with valid Bearer token'
    );

    // 8. Test `GET /api/auth/me` without Token
    const noTokenRes = await fetch(`${API_URL}/auth/me`);
    assert(
      noTokenRes.status === 401,
      'GET /api/auth/me without token returns 401 Unauthorized'
    );

    // 9. Test `GET /api/auth/me` with Invalid Token
    const invalidTokenRes = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert(
      invalidTokenRes.status === 401,
      'GET /api/auth/me with invalid token returns 401 Unauthorized'
    );

    // 10. Role-Based Access Control (RBAC) Testing
    console.log('\n--- 4. Testing Role-Based Access Control (RBAC) ---');
    // Admin on Admin route
    const adminOnAdminRes = await fetch(`${API_URL}/auth/test/admin`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(
      adminOnAdminRes.status === 200,
      'Admin can access Admin-protected route (/api/auth/test/admin)'
    );

    // Teacher on Admin route (Forbidden)
    const teacherOnAdminRes = await fetch(`${API_URL}/auth/test/admin`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(
      teacherOnAdminRes.status === 403,
      'Teacher accessing Admin-protected route returns 403 Forbidden'
    );

    // Student on Admin route (Forbidden)
    const studentOnAdminRes = await fetch(`${API_URL}/auth/test/admin`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      studentOnAdminRes.status === 403,
      'Student accessing Admin-protected route returns 403 Forbidden'
    );

    // Teacher on Teacher route (Allowed)
    const teacherOnTeacherRes = await fetch(`${API_URL}/auth/test/teacher`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(
      teacherOnTeacherRes.status === 200,
      'Teacher can access Teacher-protected route (/api/auth/test/teacher)'
    );

    // Student on Student route (Allowed)
    const studentOnStudentRes = await fetch(`${API_URL}/auth/test/student`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      studentOnStudentRes.status === 200,
      'Student can access Student-protected route (/api/auth/test/student)'
    );

    // Student on Teacher route (Forbidden)
    const studentOnTeacherRes = await fetch(`${API_URL}/auth/test/teacher`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      studentOnTeacherRes.status === 403,
      'Student accessing Teacher-protected route returns 403 Forbidden'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runAuthTests();
