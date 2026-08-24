const API_URL = 'http://localhost:5000/api';

async function runAttendanceTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 8 Attendance Management Test Suite');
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

    // 2. Authentication & Guard Checks
    console.log('\n--- 2. Testing Authentication & Guards ---');
    const unauthRes = await fetch(`${API_URL}/attendance`);
    assert(unauthRes.status === 401, 'No token request returns 401 Unauthorized');

    const invalidTokenRes = await fetch(`${API_URL}/attendance`, {
      headers: { Authorization: 'Bearer invalid_fake_token_value' },
    });
    assert(invalidTokenRes.status === 401, 'Invalid token returns 401 Unauthorized');

    // 3. Setup Test Entities (Course, 2 Classes, Subject, Teacher Assignment, 2 Students)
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
        name: `Att Test Course ${timestamp}`,
        code: `ATC_${timestamp.toString().slice(-4)}`,
        duration_years: 4,
      }),
    });
    const courseData: any = await courseRes.json();
    const courseId = courseData.data?.course?.id;

    // Create Assigned Class (Class A)
    const classARes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `Att-ClassA-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 3,
        division: 'A',
      }),
    });
    const classAData: any = await classARes.json();
    const classAId = classAData.data?.class?.id;

    // Create Unassigned Class (Class B)
    const classBRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `Att-ClassB-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 3,
        division: 'B',
      }),
    });
    const classBData: any = await classBRes.json();
    const classBId = classBData.data?.class?.id;

    // Create Subject
    const subjectRes = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Att Subject ${timestamp}`,
        code: `SUB_${timestamp.toString().slice(-4)}`,
        credits: 3,
        subject_type: 'theory',
      }),
    });
    const subjectData: any = await subjectRes.json();
    const subjectId = subjectData.data?.subject?.id;

    // Get Teacher profile belonging specifically to teacher@sms.com
    const teacherListRes = await fetch(`${API_URL}/teachers?search=teacher@sms.com&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teacherListData: any = await teacherListRes.json();
    const teacherProfileId = teacherListData.data?.teachers[0]?.id;

    // Assign Teacher to Subject & Class A
    const assignRes = await fetch(`${API_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        teacher_id: teacherProfileId,
        subject_id: subjectId,
        class_id: classAId,
      }),
    });
    assert(assignRes.status === 201, 'Assigned Teacher to Subject and Class A');

    // Create Student 1 & Enroll in Class A
    const stu1Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `att.stu1.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-ATT1-${timestamp.toString().slice(-4)}`,
        full_name: `Att Student 1 ${timestamp}`,
        date_of_birth: '2005-04-12',
        gender: 'female',
        phone: '+91 9888877701',
        admission_date: '2026-06-01',
        status: 'active',
      }),
    });
    const stu1Data: any = await stu1Res.json();
    const student1Id = stu1Data.data?.student?.id;

    await fetch(`${API_URL}/enrollments`, {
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

    // Create Student 2 & Enroll in Class A
    const stu2Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `att.stu2.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-ATT2-${timestamp.toString().slice(-4)}`,
        full_name: `Att Student 2 ${timestamp}`,
        date_of_birth: '2005-09-18',
        gender: 'male',
        phone: '+91 9888877702',
        admission_date: '2026-06-01',
        status: 'active',
      }),
    });
    const stu2Data: any = await stu2Res.json();
    const student2Id = stu2Data.data?.student?.id;

    await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student2Id,
        classId: classAId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-15',
      }),
    });

    // Create Student 3 & Enroll in Class B (Unassigned Class)
    const stu3Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `att.stu3.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-ATT3-${timestamp.toString().slice(-4)}`,
        full_name: `Att Student 3 ${timestamp}`,
        date_of_birth: '2005-11-25',
        gender: 'other',
        phone: '+91 9888877703',
        admission_date: '2026-06-01',
        status: 'active',
      }),
    });
    const stu3Data: any = await stu3Res.json();
    const student3Id = stu3Data.data?.student?.id;

    await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student3Id,
        classId: classBId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-15',
      }),
    });

    assert(
      Boolean(student1Id && student2Id && student3Id && classAId && classBId && subjectId && teacherProfileId),
      'Successfully created test entities with academic enrollments'
    );

    // 4. Test Attendance Validations & Business Rules
    console.log('\n--- 4. Testing Attendance Business Rules & Validations ---');

    // Rule 1: Student not enrolled in class
    const notEnrolledRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student3Id, // Enrolled in Class B
        classId: classAId,     // Provided Class A
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'present',
      }),
    });
    assert(
      notEnrolledRes.status === 400,
      'Marking attendance for student not enrolled in class rejected with 400 Bad Request'
    );

    // Rule 2: Subject not assigned to class
    const unassignedSubRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student3Id,
        classId: classBId, // Subject is not assigned to Class B
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'present',
      }),
    });
    assert(
      unassignedSubRes.status === 400,
      'Subject not assigned to class rejected with 400 Bad Request'
    );

    // Rule 3: Invalid status
    const invalidStatusRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'excused', // Invalid status
      }),
    });
    assert(
      invalidStatusRes.status === 400,
      'Invalid status rejected with 400 Bad Request'
    );

    // 5. Test Teacher Boundary Permissions
    console.log('\n--- 5. Testing Teacher Boundary RBAC ---');

    // Teacher cannot mark attendance for Class B (not assigned)
    const teacherUnassignedMarkRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        studentId: student3Id,
        classId: classBId,
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'present',
      }),
    });
    assert(
      teacherUnassignedMarkRes.status === 400 || teacherUnassignedMarkRes.status === 403,
      'Teacher marking unassigned class rejected with 400/403'
    );

    // Teacher can mark attendance for Class A (assigned)
    const teacherMarkRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'present',
        remarks: 'Attended full session',
      }),
    });
    const teacherMarkData: any = await teacherMarkRes.json();
    assert(teacherMarkRes.status === 201, 'Teacher successfully marks attendance for assigned Class A (201 Created)');
    const createdRecordId = teacherMarkData.data?.attendance?.id;
    assert(
      teacherMarkData.data?.attendance?.student?.studentNumber === `STU-ATT1-${timestamp.toString().slice(-4)}` &&
        teacherMarkData.data?.attendance?.status === 'present',
      'Created attendance includes complete student and class details'
    );

    // Duplicate attendance check
    const dupRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: '2026-08-25',
        status: 'present',
      }),
    });
    assert(dupRes.status === 409, 'Duplicate attendance creation rejected with 409 Conflict');

    // 6. Test Bulk Attendance Workflow
    console.log('\n--- 6. Testing Bulk Attendance ---');
    const bulkDate = '2026-08-26';

    // Bulk rejection if one student not in class
    const bulkBadStuRes = await fetch(`${API_URL}/attendance/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: bulkDate,
        records: [
          { studentId: student1Id, status: 'present' },
          { studentId: student3Id, status: 'absent' }, // Invalid student for Class A
        ],
      }),
    });
    assert(
      bulkBadStuRes.status === 400,
      'Bulk attendance with non-enrolled student rejected with 400 Bad Request'
    );

    // Valid Bulk Attendance for Class A
    const bulkRes = await fetch(`${API_URL}/attendance/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: bulkDate,
        records: [
          { studentId: student1Id, status: 'late', remarks: 'Late by 10 mins' },
          { studentId: student2Id, status: 'absent', remarks: 'Sick leave' },
        ],
      }),
    });
    const bulkData: any = await bulkRes.json();
    assert(bulkRes.status === 201, 'Bulk attendance created successfully with 201 Created');
    assert(bulkData.data?.records?.length === 2, 'Bulk attendance returned 2 student records');

    // 7. Test Attendance Summary & Percentage Calculation
    console.log('\n--- 7. Testing Attendance Summary Calculation ---');
    const summaryRes = await fetch(
      `${API_URL}/attendance/summary?classId=${classAId}&subjectId=${subjectId}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const summaryData: any = await summaryRes.json();
    assert(summaryRes.status === 200, 'GET /api/attendance/summary returns 200 OK');
    const summary = summaryData.data;
    // Expected: 3 total records (Student 1: present, late; Student 2: absent)
    // present=1, late=1, absent=1, total=3 -> percentage = ((1 + 1) / 3) * 100 = 66.7%
    assert(
      summary.total === 3 &&
        summary.present === 1 &&
        summary.late === 1 &&
        summary.absent === 1 &&
        Math.abs(summary.percentage - 66.7) < 0.5,
      `Calculated attendance metrics correctly: total=${summary.total}, present=${summary.present}, late=${summary.late}, absent=${summary.absent}, pct=${summary.percentage}%`
    );

    // 8. Test Student Role Permissions
    console.log('\n--- 8. Testing Student Role RBAC ---');
    const studentAttListRes = await fetch(`${API_URL}/attendance`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(studentAttListRes.status === 200, 'Student can access GET /api/attendance (200 OK)');

    const studentMarkRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        studentId: student1Id,
        classId: classAId,
        subjectId: subjectId,
        attendanceDate: '2026-08-27',
        status: 'present',
      }),
    });
    assert(studentMarkRes.status === 403, 'Student cannot mark attendance (403 Forbidden)');

    const studentUpdateRes = await fetch(`${API_URL}/attendance/${createdRecordId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ status: 'present' }),
    });
    assert(studentUpdateRes.status === 403, 'Student cannot update attendance (403 Forbidden)');

    const studentDeleteRes = await fetch(`${API_URL}/attendance/${createdRecordId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(studentDeleteRes.status === 403, 'Student cannot delete attendance (403 Forbidden)');

    // 9. Test Update & Delete Operations
    console.log('\n--- 9. Testing Attendance Edit & Delete Operations ---');

    // Teacher can edit status/remarks for assigned class
    const updateRes = await fetch(`${API_URL}/attendance/${createdRecordId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        status: 'late',
        remarks: 'Corrected status to late',
      }),
    });
    const updateData: any = await updateRes.json();
    assert(updateRes.status === 200, 'Teacher can update status/remarks on assigned record (200 OK)');
    assert(
      updateData.data?.attendance?.status === 'late' &&
        updateData.data?.attendance?.remarks === 'Corrected status to late',
      'Updated record reflects new status and remarks'
    );

    // Teacher cannot delete attendance
    const teacherDeleteRes = await fetch(`${API_URL}/attendance/${createdRecordId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherDeleteRes.status === 403, 'Teacher cannot delete attendance record (403 Forbidden)');

    // Admin can delete attendance
    const adminDeleteRes = await fetch(`${API_URL}/attendance/${createdRecordId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminDeleteRes.status === 200, 'Admin can delete attendance record (200 OK)');

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runAttendanceTests();
