const API_URL = 'http://localhost:5000/api';

async function runTimetableTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 10 Timetable Management Test Suite');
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

    // 2. Setup Academic Entities
    console.log('\n--- 2. Setting Up Test Academic Entities ---');
    const timestamp = Date.now();

    const deptRes = await fetch(`${API_URL}/departments?status=active&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const deptData: any = await deptRes.json();
    const deptId = deptData.data?.departments[0]?.id;

    // Course
    const courseRes = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        department_id: deptId,
        name: `Timetable Course ${timestamp}`,
        code: `TTC_${timestamp.toString().slice(-4)}`,
        duration_years: 4,
      }),
    });
    const courseData: any = await courseRes.json();
    const courseId = courseData.data?.course?.id;

    // Class A
    const classARes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `TT-ClassA-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 3,
        division: 'A',
      }),
    });
    const classAData: any = await classARes.json();
    const classAId = classAData.data?.class?.id;

    // Class B
    const classBRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `TT-ClassB-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 3,
        division: 'B',
      }),
    });
    const classBData: any = await classBRes.json();
    const classBId = classBData.data?.class?.id;

    // Subject 1 (Assigned to teacher in Class A and Class B)
    const sub1Res = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Software Architecture ${timestamp}`,
        code: `SA_${timestamp.toString().slice(-4)}`,
        credits: 4,
        subject_type: 'theory',
      }),
    });
    const sub1Data: any = await sub1Res.json();
    const sub1Id = sub1Data.data?.subject?.id;

    // Subject 2 (Assigned to another teacher or unassigned)
    const sub2Res = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Compiler Design ${timestamp}`,
        code: `CD_${timestamp.toString().slice(-4)}`,
        credits: 4,
        subject_type: 'theory',
      }),
    });
    const sub2Data: any = await sub2Res.json();
    const sub2Id = sub2Data.data?.subject?.id;

    // Teacher profile for teacher@sms.com
    const teacherListRes = await fetch(`${API_URL}/teachers?search=teacher@sms.com&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teacherListData: any = await teacherListRes.json();
    const teacherProfileId = teacherListData.data?.teachers[0]?.id;

    // Assign Teacher to Subject 1 in Class A
    await fetch(`${API_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        teacher_id: teacherProfileId,
        subject_id: sub1Id,
        class_id: classAId,
      }),
    });

    // Also assign Teacher to Subject 1 in Class B (for conflict testing across classes)
    await fetch(`${API_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        teacher_id: teacherProfileId,
        subject_id: sub1Id,
        class_id: classBId,
      }),
    });

    // Create & Enroll Student in Class A
    const stuRes = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `tt.stu.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-TT-${timestamp.toString().slice(-4)}`,
        full_name: `Timetable Student ${timestamp}`,
        date_of_birth: '2004-06-12',
        gender: 'female',
        phone: '+91 9777722201',
        admission_date: '2026-06-01',
        status: 'active',
      }),
    });
    const stuData: any = await stuRes.json();
    const studentId = stuData.data?.student?.id;

    await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId,
        classId: classAId,
        academicYear: '2026-27',
        enrollmentDate: '2026-06-15',
      }),
    });

    assert(
      Boolean(classAId && classBId && sub1Id && sub2Id && teacherProfileId),
      'Set up test classes, subjects, teacher assignments, and student enrollment'
    );

    // 3. Testing Timetable Validations & Business Rules
    console.log('\n--- 3. Testing Timetable Validations & Rules ---');

    // Rule: startTime >= endTime rejection
    const badTimeRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '11:00:00',
        endTime: '10:00:00', // earlier than start
        room: 'Lab 101',
      }),
    });
    assert(badTimeRes.status === 400, 'Start time >= end time rejected with 400 Bad Request');

    // Rule: Teacher not assigned to subject/class
    const unassignedRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: sub2Id, // Unassigned to teacher
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '10:00:00',
        endTime: '11:00:00',
        room: 'Lab 101',
      }),
    });
    assert(
      unassignedRes.status === 400,
      'Scheduling slot without valid teacher assignment rejected with 400 Bad Request'
    );

    // 4. Create Valid Timetable Slot
    console.log('\n--- 4. Creating Valid Timetable Slot ---');
    const createSlotRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '09:00:00',
        endTime: '10:00:00',
        room: 'Room 302',
      }),
    });
    const createSlotData: any = await createSlotRes.json();
    assert(createSlotRes.status === 201, 'Create Timetable Slot returns 201 Created');
    const slotId = createSlotData.data?.slot?.id;
    assert(
      createSlotData.data?.slot?.room === 'Room 302' &&
        createSlotData.data?.slot?.day_of_week === 'Tuesday',
      'Timetable slot created with correct room and day of week'
    );

    // 5. Conflict Prevention
    console.log('\n--- 5. Testing Time Conflict Prevention ---');

    // Class Conflict: Same class A, same day Tuesday, overlapping time 09:30-10:30
    const classConflictRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '09:30:00', // Overlaps with 09:00-10:00
        endTime: '10:30:00',
        room: 'Room 303',
      }),
    });
    assert(
      classConflictRes.status === 409,
      'Overlapping class schedule rejected with 409 Conflict'
    );

    // Teacher Conflict: Different class B, same teacher, same day Tuesday, overlapping time 09:00-10:00
    const teacherConflictRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classBId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '09:00:00', // Overlaps with Teacher's 09:00-10:00 in Class A
        endTime: '10:00:00',
        room: 'Room 401',
      }),
    });
    assert(
      teacherConflictRes.status === 409,
      'Overlapping teacher schedule across classes rejected with 409 Conflict'
    );

    // Adjacent non-overlapping time slot should succeed (10:00-11:00)
    const nonOverlapRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        classId: classBId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Tuesday',
        startTime: '10:00:00',
        endTime: '11:00:00',
        room: 'Room 401',
      }),
    });
    assert(
      nonOverlapRes.status === 201,
      'Adjacent non-overlapping slot (10:00-11:00) succeeds with 201 Created'
    );
    const slot2Data: any = await nonOverlapRes.json();
    const slot2Id = slot2Data.data?.slot?.id;

    // 6. Test GET by ID and Update
    console.log('\n--- 6. Testing GET by ID and Update ---');
    const getSlotRes = await fetch(`${API_URL}/timetable/${slotId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const getSlotData: any = await getSlotRes.json();
    assert(
      getSlotRes.status === 200 && getSlotData.data?.slot?.id === slotId,
      'GET /api/timetable/:id returns 200 with slot data'
    );

    const updateSlotRes = await fetch(`${API_URL}/timetable/${slotId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        room: 'Room 302-B',
      }),
    });
    const updateSlotData: any = await updateSlotRes.json();
    assert(
      updateSlotRes.status === 200 && updateSlotData.data?.slot?.room === 'Room 302-B',
      'Update timetable modifies room successfully (200 OK)'
    );

    // 7. Test Filtering & Listing
    console.log('\n--- 7. Testing Listing & Filters ---');
    const listRes = await fetch(`${API_URL}/timetable?classId=${classAId}&day=Tuesday`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const listData: any = await listRes.json();
    assert(
      listRes.status === 200 && listData.data?.timetable?.length > 0,
      'Filter timetable by classId and day returns matching records'
    );

    // 8. Test RBAC Isolation
    console.log('\n--- 8. Testing RBAC Isolation ---');

    // Unauthenticated request
    const noTokenRes = await fetch(`${API_URL}/timetable`);
    assert(noTokenRes.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    // Student cannot create/update/delete
    const studentCreateRes = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        classId: classAId,
        subjectId: sub1Id,
        teacherId: teacherProfileId,
        dayOfWeek: 'Wednesday',
        startTime: '10:00:00',
        endTime: '11:00:00',
        room: 'Room 101',
      }),
    });
    assert(studentCreateRes.status === 403, 'Student cannot create timetable slot (403 Forbidden)');

    // Teacher cannot delete
    const teacherDeleteRes = await fetch(`${API_URL}/timetable/${slotId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherDeleteRes.status === 403, 'Teacher cannot delete timetable slot (403 Forbidden)');

    // Teacher retrieves own timetable
    const teacherListRes2 = await fetch(`${API_URL}/timetable`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const teacherListData2: any = await teacherListRes2.json();
    const teacherSlots = teacherListData2.data?.timetable || [];
    const allTeacherOwn = teacherSlots.every((s: any) => s.teacher_id === teacherProfileId);
    assert(
      teacherListRes2.status === 200 && allTeacherOwn,
      'Teacher automatically receives only their own timetable schedule'
    );

    // Student retrieves own class timetable
    const studentListRes = await fetch(`${API_URL}/timetable`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      studentListRes.status === 200,
      'Student receives timetable for their actively enrolled class'
    );

    // 9. Test Delete Slot
    console.log('\n--- 9. Testing Admin Deletion ---');
    const deleteRes = await fetch(`${API_URL}/timetable/${slotId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(deleteRes.status === 200, 'Admin deletes timetable slot (200 OK)');

    if (slot2Id) {
      await fetch(`${API_URL}/timetable/${slot2Id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }

    console.log('\n====================================================');
    console.log(`📊 Timetable Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal timetable test error:', error?.message || error);
  }
}

runTimetableTests();
