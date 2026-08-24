const API_URL = 'http://localhost:5000/api';

async function runEnrollmentTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 7 Student Enrollment Test Suite');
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

    // 2. Test RBAC on Enrollment Endpoints
    console.log('\n--- 2. Testing Enrollment RBAC ---');
    const enrollAdmin = await fetch(`${API_URL}/enrollments`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(enrollAdmin.status === 200, 'Admin can access GET /api/enrollments (200 OK)');

    const enrollTeacher = await fetch(`${API_URL}/enrollments`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(enrollTeacher.status === 403, 'Teacher accessing GET /api/enrollments returns 403 Forbidden');

    const enrollStudent = await fetch(`${API_URL}/enrollments`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(enrollStudent.status === 403, 'Student accessing GET /api/enrollments returns 403 Forbidden');

    const enrollUnauth = await fetch(`${API_URL}/enrollments`);
    assert(enrollUnauth.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    // 3. Setup Test Entities (Course, 2 Classes, and 2 Students)
    console.log('\n--- 3. Setting Up Test Hierarchy Entities ---');
    const timestamp = Date.now();

    // Get active department
    const deptRes = await fetch(`${API_URL}/departments?status=active&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const deptData: any = await deptRes.json();
    const deptId = deptData.data?.departments[0]?.id;

    // Create course
    const courseRes = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        department_id: deptId,
        name: `Enrollment Test Course ${timestamp}`,
        code: `ENR_${timestamp.toString().slice(-4)}`,
        duration_years: 3,
      }),
    });
    const courseData: any = await courseRes.json();
    const testCourseId = courseData.data?.course?.id;

    // Create Class A
    const classARes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: testCourseId,
        name: `Class-A-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 1,
        division: 'A',
      }),
    });
    const classAData: any = await classARes.json();
    const classAId = classAData.data?.class?.id;

    // Create Class B
    const classBRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: testCourseId,
        name: `Class-B-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 1,
        division: 'B',
      }),
    });
    const classBData: any = await classBRes.json();
    const classBId = classBData.data?.class?.id;

    // Create Active Student 1
    const stu1Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `enr.stu1.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-ENR1-${timestamp.toString().slice(-4)}`,
        full_name: `Enrollment Student 1 ${timestamp}`,
        date_of_birth: '2005-02-10',
        gender: 'female',
        phone: '+91 9123456780',
        admission_date: '2026-06-01',
        status: 'active',
      }),
    });
    const stu1Data: any = await stu1Res.json();
    const student1Id = stu1Data.data?.student?.id;

    // Create Inactive Student 2
    const stu2Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `enr.stu2.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-ENR2-${timestamp.toString().slice(-4)}`,
        full_name: `Inactive Student ${timestamp}`,
        date_of_birth: '2005-08-20',
        gender: 'male',
        phone: '+91 9123456781',
        admission_date: '2026-06-01',
        status: 'inactive',
      }),
    });
    const stu2Data: any = await stu2Res.json();
    const inactiveStudentId = stu2Data.data?.student?.id;

    assert(
      Boolean(testCourseId && classAId && classBId && student1Id && inactiveStudentId),
      'Successfully created test course, 2 classes, and 2 students'
    );

    // 4. Test Enrollment Creation & Validations
    console.log('\n--- 4. Testing Enrollment Creation & Validations ---');

    // Inactive Student Rejection
    const rejectInactiveStuRes = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: inactiveStudentId,
        classId: classAId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-15',
      }),
    });
    assert(
      rejectInactiveStuRes.status === 400,
      'Enrolling inactive student rejected with 400 Bad Request'
    );

    // Valid Enrollment Creation
    const createEnrollRes = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-15',
      }),
    });
    const createEnrollData: any = await createEnrollRes.json();
    assert(createEnrollRes.status === 201, 'Create Enrollment returns 201 Created');
    const enrollment1 = createEnrollData.data?.enrollment;
    assert(
      enrollment1?.student?.id === student1Id &&
        enrollment1?.class?.id === classAId &&
        enrollment1?.status === 'active' &&
        Boolean(enrollment1?.course?.name) &&
        Boolean(enrollment1?.department?.name),
      'Created enrollment contains complete joined student, class, course, and department details'
    );
    assert(
      !('password' in (enrollment1?.student || {})) &&
        !('password_hash' in (enrollment1?.student || {})),
      'Enrollment response never exposes password or password_hash'
    );

    // 5. Test Duplicate Active Enrollment Rejection
    console.log('\n--- 5. Testing Single Active Enrollment Rule ---');
    const dupActiveEnrollRes = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classBId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-16',
      }),
    });
    assert(
      dupActiveEnrollRes.status === 409,
      'Second active enrollment for same student rejected with 409 Conflict'
    );

    // 6. Test Student Transfer
    console.log('\n--- 6. Testing Student Transfer Workflow ---');
    const transferRes = await fetch(`${API_URL}/enrollments/${enrollment1.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classBId,
        academicYear: '2026-27',
        enrollmentDate: '2026-07-01',
      }),
    });
    const transferData: any = await transferRes.json();
    assert(transferRes.status === 200, 'Transfer Student PUT /api/enrollments/:id returns 200 OK');
    const newEnrollment = transferData.data?.enrollment;
    assert(
      newEnrollment?.id !== enrollment1.id &&
        newEnrollment?.class?.id === classBId &&
        newEnrollment?.status === 'active',
      'New active enrollment created in Class B'
    );

    // Verify old enrollment is now 'completed'
    const oldEnrollRes = await fetch(`${API_URL}/enrollments/${enrollment1.id}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const oldEnrollData: any = await oldEnrollRes.json();
    assert(
      oldEnrollData.data?.enrollment?.status === 'completed',
      'Previous enrollment record preserved in database with status=completed'
    );

    // 7. Test Status Update & Deactivation
    console.log('\n--- 7. Testing Enrollment Status Updates ---');
    const cancelRes = await fetch(`${API_URL}/enrollments/${newEnrollment.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    assert(cancelRes.status === 200, 'PATCH enrollment status to cancelled returns 200 OK');

    // Once cancelled, student can be enrolled again in active class
    const reEnrollRes = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        academicYear: '2026-27',
        enrollmentDate: '2026-07-15',
      }),
    });
    assert(reEnrollRes.status === 201, 'Student can be re-enrolled once previous enrollment is cancelled');

    // 8. Test Search & Filter Endpoints
    console.log('\n--- 8. Testing List, Search & Filters ---');
    const searchRes = await fetch(
      `${API_URL}/enrollments?search=STU-ENR1-${timestamp.toString().slice(-4)}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const searchData: any = await searchRes.json();
    assert(
      searchRes.status === 200 &&
        searchData.data?.enrollments?.length > 0 &&
        searchData.data?.pagination?.total >= 3,
      'Search by student number returns all active and historical enrollments for student'
    );

    const filterStatusRes = await fetch(
      `${API_URL}/enrollments?search=STU-ENR1-${timestamp.toString().slice(-4)}&status=active`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const filterStatusData: any = await filterStatusRes.json();
    assert(
      filterStatusRes.status === 200 &&
        filterStatusData.data?.enrollments?.every((e: any) => e.status === 'active'),
      'Filter by status=active returns only active enrollments'
    );

    // 9. Test Student Details Integration
    console.log('\n--- 9. Testing Student Details Integration ---');
    const studentDetailRes = await fetch(`${API_URL}/students/${student1Id}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const studentDetailData: any = await studentDetailRes.json();
    assert(
      studentDetailRes.status === 200 &&
        Boolean(studentDetailData.data?.student?.active_enrollment) &&
        studentDetailData.data?.student?.enrollment_history?.length >= 3,
      'GET /api/students/:id returns active_enrollment and enrollment_history'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runEnrollmentTests();
