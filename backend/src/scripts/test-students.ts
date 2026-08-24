const API_URL = 'http://localhost:5000/api';

async function runStudentTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 4 Student Management API Test Suite');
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

    // 2. Test Authorization Guards
    console.log('\n--- 2. Testing RBAC Endpoint Authorization ---');
    const adminAccess = await fetch(`${API_URL}/students`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminAccess.status === 200, 'Admin can access GET /api/students (200 OK)');

    const teacherAccess = await fetch(`${API_URL}/students`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherAccess.status === 403, 'Teacher accessing GET /api/students returns 403 Forbidden');

    const studentAccess = await fetch(`${API_URL}/students`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(studentAccess.status === 403, 'Student accessing GET /api/students returns 403 Forbidden');

    const unauthAccess = await fetch(`${API_URL}/students`);
    assert(unauthAccess.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    // 3. Test Student Creation (POST /api/students)
    console.log('\n--- 3. Testing Student Creation ---');
    const timestamp = Date.now();
    const newStudentNumber = `STU-AUTO-${timestamp.toString().slice(-4)}`;
    const newStudentEmail = `student_${timestamp}@sms.com`;

    const createRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        student_number: newStudentNumber,
        full_name: 'Jane Doe',
        email: newStudentEmail,
        password: 'Password@123',
        date_of_birth: '2003-08-20',
        gender: 'female',
        phone: '+91 9876501234',
        address: '100 University Ave, Campus View',
        admission_date: '2026-08-01',
        status: 'active',
      }),
    });
    const createData: any = await createRes.json();

    assert(
      createRes.status === 201 && createData.success === true,
      'Admin creates new student (201 Created)'
    );
    assert(
      createData.data?.student?.student_number === newStudentNumber &&
        createData.data?.student?.email === newStudentEmail &&
        createData.data?.student?.user_id > 0,
      'Created student is properly linked to a new user account'
    );
    assert(
      !('password' in createData.data?.student) &&
        !('password_hash' in createData.data?.student),
      'Created student response does NOT expose password or password_hash'
    );

    const createdStudentId = createData.data?.student?.id;

    // 4. Test Negative Validation & Duplicates
    console.log('\n--- 4. Testing Negative Scenarios & Validation ---');
    // Duplicate Email
    const dupEmailRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        student_number: `STU-OTHER-${timestamp}`,
        full_name: 'Another Student',
        email: newStudentEmail,
        password: 'Password@123',
        date_of_birth: '2003-08-20',
        gender: 'female',
        phone: '+91 9876501234',
        admission_date: '2026-08-01',
      }),
    });
    assert(dupEmailRes.status === 409, 'Duplicate email registration rejected with 409 Conflict');

    // Duplicate Student Number
    const dupNumberRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        student_number: newStudentNumber,
        full_name: 'Another Student',
        email: `unique_${timestamp}@sms.com`,
        password: 'Password@123',
        date_of_birth: '2003-08-20',
        gender: 'female',
        phone: '+91 9876501234',
        admission_date: '2026-08-01',
      }),
    });
    assert(dupNumberRes.status === 409, 'Duplicate student number rejected with 409 Conflict');

    // Missing required fields
    const missingRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        student_number: '',
        full_name: '',
      }),
    });
    assert(missingRes.status === 400, 'Missing fields rejected with 400 Bad Request');

    // Invalid gender
    const invalidGenderRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        student_number: `STU-GEND-${timestamp}`,
        full_name: 'Sample',
        email: `gend_${timestamp}@sms.com`,
        password: 'Password@123',
        date_of_birth: '2003-08-20',
        gender: 'invalid_option',
        phone: '+91 9876501234',
        admission_date: '2026-08-01',
      }),
    });
    assert(invalidGenderRes.status === 400, 'Invalid gender option rejected with 400 Bad Request');

    // 5. Test Search, Filtering, and Pagination
    console.log('\n--- 5. Testing Search, Filter & Pagination ---');
    // Search by student number
    const searchRes = await fetch(
      `${API_URL}/students?search=${newStudentNumber}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const searchData: any = await searchRes.json();
    assert(
      searchRes.status === 200 &&
        searchData.data?.students?.some((s: any) => s.student_number === newStudentNumber),
      'Search by student number returns matching student'
    );

    // Search by full name
    const searchNameRes = await fetch(`${API_URL}/students?search=Jane Doe`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const searchNameData: any = await searchNameRes.json();
    assert(
      searchNameData.data?.students?.some((s: any) => s.full_name === 'Jane Doe'),
      'Search by full name returns matching student'
    );

    // Filter by status=active
    const filterActiveRes = await fetch(`${API_URL}/students?status=active`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const filterActiveData: any = await filterActiveRes.json();
    assert(
      filterActiveData.data?.students?.every((s: any) => s.status === 'active'),
      'Status filter (active) returns only active students'
    );

    // Pagination metadata check
    const pageRes = await fetch(`${API_URL}/students?page=1&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const pageData: any = await pageRes.json();
    assert(
      pageData.data?.pagination?.page === 1 &&
        pageData.data?.pagination?.limit === 5 &&
        typeof pageData.data?.pagination?.total === 'number' &&
        typeof pageData.data?.pagination?.totalPages === 'number',
      'Pagination metadata structure verified (page, limit, total, totalPages)'
    );

    // 6. Test Single Student Retrieval (GET /api/students/:id)
    console.log('\n--- 6. Testing GET /api/students/:id ---');
    const getSingleRes = await fetch(`${API_URL}/students/${createdStudentId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const getSingleData: any = await getSingleRes.json();
    assert(
      getSingleRes.status === 200 &&
        getSingleData.data?.student?.id === createdStudentId &&
        getSingleData.data?.student?.email === newStudentEmail,
      'Get single student returns correct record with user details'
    );

    // Non-existent ID
    const notFoundRes = await fetch(`${API_URL}/students/999999`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(notFoundRes.status === 404, 'Non-existent student ID returns 404 Not Found');

    // 7. Test Student Update (PUT /api/students/:id)
    console.log('\n--- 7. Testing Student Update ---');
    const updateRes = await fetch(`${API_URL}/students/${createdStudentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        full_name: 'Jane Doe Updated',
        phone: '+91 9111122222',
        address: '500 Updated Residence Lane',
      }),
    });
    const updateData: any = await updateRes.json();
    assert(
      updateRes.status === 200 &&
        updateData.data?.student?.full_name === 'Jane Doe Updated' &&
        updateData.data?.student?.phone === '+91 9111122222' &&
        updateData.data?.student?.address === '500 Updated Residence Lane',
      'Update student modifies full_name, phone, and address'
    );

    // 8. Test Student Deactivation & Reactivation (PATCH /api/students/:id/status)
    console.log('\n--- 8. Testing Deactivation and Reactivation ---');
    // Deactivate
    const deactRes = await fetch(`${API_URL}/students/${createdStudentId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'inactive' }),
    });
    const deactData: any = await deactRes.json();
    assert(
      deactRes.status === 200 &&
        deactData.data?.student?.status === 'inactive' &&
        deactData.data?.student?.user_is_active === false,
      'Deactivating student sets student status=inactive and user_is_active=false'
    );

    // Verify deactivated student cannot log in
    const deactLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newStudentEmail, password: 'Password@123' }),
    });
    assert(
      deactLoginRes.status === 403,
      'Deactivated student login is rejected with 403 Forbidden'
    );

    // Reactivate
    const reactRes = await fetch(`${API_URL}/students/${createdStudentId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'active' }),
    });
    const reactData: any = await reactRes.json();
    assert(
      reactRes.status === 200 &&
        reactData.data?.student?.status === 'active' &&
        reactData.data?.student?.user_is_active === true,
      'Reactivating student sets student status=active and user_is_active=true'
    );

    // Verify reactivated student can log in again
    const reactLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newStudentEmail, password: 'Password@123' }),
    });
    assert(
      reactLoginRes.status === 200,
      'Reactivated student login succeeds (200 OK)'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runStudentTests();
