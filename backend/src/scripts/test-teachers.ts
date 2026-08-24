const API_URL = 'http://localhost:5000/api';

async function runTeacherTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 5 Teacher Management API Test Suite');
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
    const adminAccess = await fetch(`${API_URL}/teachers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminAccess.status === 200, 'Admin can access GET /api/teachers (200 OK)');

    const teacherAccess = await fetch(`${API_URL}/teachers`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherAccess.status === 403, 'Teacher accessing GET /api/teachers returns 403 Forbidden');

    const studentAccess = await fetch(`${API_URL}/teachers`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(studentAccess.status === 403, 'Student accessing GET /api/teachers returns 403 Forbidden');

    const unauthAccess = await fetch(`${API_URL}/teachers`);
    assert(unauthAccess.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    // 3. Test Teacher Creation (POST /api/teachers)
    console.log('\n--- 3. Testing Teacher Creation ---');
    const timestamp = Date.now();
    const newEmployeeNumber = `EMP-AUTO-${timestamp.toString().slice(-4)}`;
    const newTeacherEmail = `teacher_${timestamp}@sms.com`;

    const createRes = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        employee_number: newEmployeeNumber,
        full_name: 'Dr. Alan Turing',
        email: newTeacherEmail,
        password: 'Password@123',
        date_of_birth: '1980-06-23',
        gender: 'male',
        qualification: 'Ph.D. in Computer Science',
        specialization: 'Theoretical Computing & Cryptography',
        phone: '+91 9876543210',
        address: '42 Bletchley Road, Faculty Block',
        joining_date: '2025-08-01',
        status: 'active',
      }),
    });
    const createData: any = await createRes.json();

    assert(
      createRes.status === 201 && createData.success === true,
      'Admin creates new teacher (201 Created)'
    );
    assert(
      createData.data?.teacher?.employee_number === newEmployeeNumber &&
        createData.data?.teacher?.email === newTeacherEmail &&
        createData.data?.teacher?.user_id > 0,
      'Created teacher is properly linked to a new user account'
    );
    assert(
      !('password' in createData.data?.teacher) &&
        !('password_hash' in createData.data?.teacher),
      'Created teacher response does NOT expose password or password_hash'
    );

    const createdTeacherId = createData.data?.teacher?.id;

    // 4. Test Negative Validation & Duplicates
    console.log('\n--- 4. Testing Negative Scenarios & Validation ---');
    // Duplicate Email
    const dupEmailRes = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        employee_number: `EMP-OTHER-${timestamp}`,
        full_name: 'Another Teacher',
        email: newTeacherEmail,
        password: 'Password@123',
        date_of_birth: '1980-06-23',
        gender: 'male',
        qualification: 'Ph.D.',
        phone: '+91 9876543210',
        joining_date: '2025-08-01',
      }),
    });
    assert(dupEmailRes.status === 409, 'Duplicate email registration rejected with 409 Conflict');

    // Duplicate Employee Number
    const dupNumberRes = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        employee_number: newEmployeeNumber,
        full_name: 'Another Teacher',
        email: `unique_teacher_${timestamp}@sms.com`,
        password: 'Password@123',
        date_of_birth: '1980-06-23',
        gender: 'male',
        qualification: 'Ph.D.',
        phone: '+91 9876543210',
        joining_date: '2025-08-01',
      }),
    });
    assert(dupNumberRes.status === 409, 'Duplicate employee number rejected with 409 Conflict');

    // Missing required fields
    const missingRes = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        employee_number: '',
        full_name: '',
      }),
    });
    assert(missingRes.status === 400, 'Missing fields rejected with 400 Bad Request');

    // Invalid gender
    const invalidGenderRes = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        employee_number: `EMP-GEND-${timestamp}`,
        full_name: 'Sample Teacher',
        email: `gend_t_${timestamp}@sms.com`,
        password: 'Password@123',
        date_of_birth: '1980-06-23',
        gender: 'invalid_option',
        qualification: 'M.Sc.',
        phone: '+91 9876543210',
        joining_date: '2025-08-01',
      }),
    });
    assert(invalidGenderRes.status === 400, 'Invalid gender option rejected with 400 Bad Request');

    // 5. Test Search, Filtering, and Pagination
    console.log('\n--- 5. Testing Search, Filter & Pagination ---');
    // Search by employee number
    const searchRes = await fetch(
      `${API_URL}/teachers?search=${newEmployeeNumber}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const searchData: any = await searchRes.json();
    assert(
      searchRes.status === 200 &&
        searchData.data?.teachers?.some((t: any) => t.employee_number === newEmployeeNumber),
      'Search by employee number returns matching teacher'
    );

    // Search by full name
    const searchNameRes = await fetch(`${API_URL}/teachers?search=Alan Turing`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const searchNameData: any = await searchNameRes.json();
    assert(
      searchNameData.data?.teachers?.some((t: any) => t.full_name === 'Dr. Alan Turing'),
      'Search by full name returns matching teacher'
    );

    // Search by specialization
    const searchSpecRes = await fetch(`${API_URL}/teachers?search=Cryptography`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const searchSpecData: any = await searchSpecRes.json();
    assert(
      searchSpecData.data?.teachers?.some((t: any) => t.specialization?.includes('Cryptography')),
      'Search by specialization returns matching teacher'
    );

    // Filter by status=active
    const filterActiveRes = await fetch(`${API_URL}/teachers?status=active`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const filterActiveData: any = await filterActiveRes.json();
    assert(
      filterActiveData.data?.teachers?.every((t: any) => t.status === 'active'),
      'Status filter (active) returns only active teachers'
    );

    // Pagination metadata check
    const pageRes = await fetch(`${API_URL}/teachers?page=1&limit=5`, {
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

    // 6. Test Single Teacher Retrieval (GET /api/teachers/:id)
    console.log('\n--- 6. Testing GET /api/teachers/:id ---');
    const getSingleRes = await fetch(`${API_URL}/teachers/${createdTeacherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const getSingleData: any = await getSingleRes.json();
    assert(
      getSingleRes.status === 200 &&
        getSingleData.data?.teacher?.id === createdTeacherId &&
        getSingleData.data?.teacher?.email === newTeacherEmail,
      'Get single teacher returns correct record with user details'
    );

    // Non-existent ID
    const notFoundRes = await fetch(`${API_URL}/teachers/999999`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(notFoundRes.status === 404, 'Non-existent teacher ID returns 404 Not Found');

    // 7. Test Teacher Update (PUT /api/teachers/:id)
    console.log('\n--- 7. Testing Teacher Update ---');
    const updateRes = await fetch(`${API_URL}/teachers/${createdTeacherId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        full_name: 'Dr. Alan M. Turing',
        qualification: 'D.Sc. in Computer Science',
        specialization: 'Quantum Algorithms & AI',
        phone: '+91 9111133333',
        address: '500 Tech Boulevard, Dean Suite',
      }),
    });
    const updateData: any = await updateRes.json();
    assert(
      updateRes.status === 200 &&
        updateData.data?.teacher?.full_name === 'Dr. Alan M. Turing' &&
        updateData.data?.teacher?.qualification === 'D.Sc. in Computer Science' &&
        updateData.data?.teacher?.specialization === 'Quantum Algorithms & AI' &&
        updateData.data?.teacher?.phone === '+91 9111133333',
      'Update teacher modifies qualification, specialization, and phone'
    );

    // 8. Test Teacher Deactivation & Reactivation (PATCH /api/teachers/:id/status)
    console.log('\n--- 8. Testing Deactivation and Reactivation ---');
    // Deactivate
    const deactRes = await fetch(`${API_URL}/teachers/${createdTeacherId}/status`, {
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
        deactData.data?.teacher?.status === 'inactive' &&
        deactData.data?.teacher?.user_is_active === false,
      'Deactivating teacher sets teacher status=inactive and user_is_active=false'
    );

    // Verify deactivated teacher cannot log in
    const deactLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newTeacherEmail, password: 'Password@123' }),
    });
    assert(
      deactLoginRes.status === 403,
      'Deactivated teacher login is rejected with 403 Forbidden'
    );

    // Reactivate
    const reactRes = await fetch(`${API_URL}/teachers/${createdTeacherId}/status`, {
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
        reactData.data?.teacher?.status === 'active' &&
        reactData.data?.teacher?.user_is_active === true,
      'Reactivating teacher sets teacher status=active and user_is_active=true'
    );

    // Verify reactivated teacher can log in again
    const reactLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newTeacherEmail, password: 'Password@123' }),
    });
    assert(
      reactLoginRes.status === 200,
      'Reactivated teacher login succeeds (200 OK)'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runTeacherTests();
