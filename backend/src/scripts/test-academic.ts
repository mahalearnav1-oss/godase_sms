const API_URL = 'http://localhost:5000/api';

async function runAcademicTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 6 Academic Structure Test Suite');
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

    // 2. Test RBAC on Academic Endpoints
    console.log('\n--- 2. Testing Academic RBAC ---');
    const deptAdmin = await fetch(`${API_URL}/departments`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(deptAdmin.status === 200, 'Admin can access GET /api/departments (200 OK)');

    const deptTeacher = await fetch(`${API_URL}/departments`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(deptTeacher.status === 403, 'Teacher accessing GET /api/departments returns 403 Forbidden');

    const deptStudent = await fetch(`${API_URL}/departments`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(deptStudent.status === 403, 'Student accessing GET /api/departments returns 403 Forbidden');

    const deptUnauth = await fetch(`${API_URL}/departments`);
    assert(deptUnauth.status === 401, 'Unauthenticated request returns 401 Unauthorized');

    // 3. Test Departments
    console.log('\n--- 3. Testing Departments CRUD & Validations ---');
    const timestamp = Date.now();
    const deptCode = `DEPT_${timestamp.toString().slice(-4)}`;
    const deptName = `Dept of Applied Sciences ${timestamp}`;

    const createDeptRes = await fetch(`${API_URL}/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: deptName,
        code: deptCode,
        description: 'Test Department',
        status: 'active',
      }),
    });
    const createDeptData: any = await createDeptRes.json();
    assert(createDeptRes.status === 201, 'Create Department returns 201 Created');
    const createdDeptId = createDeptData.data?.department?.id;

    // Duplicate Department code
    const dupDeptCodeRes = await fetch(`${API_URL}/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Other Name ${timestamp}`,
        code: deptCode,
      }),
    });
    assert(dupDeptCodeRes.status === 409, 'Duplicate Department code rejected with 409 Conflict');

    // List & Search Departments
    const searchDeptRes = await fetch(`${API_URL}/departments?search=${deptCode}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const searchDeptData: any = await searchDeptRes.json();
    assert(
      searchDeptRes.status === 200 &&
        searchDeptData.data?.departments?.some((d: any) => d.code === deptCode),
      'Search department returns matching department'
    );

    // Update Department
    const updateDeptRes = await fetch(`${API_URL}/departments/${createdDeptId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        description: 'Updated Description',
      }),
    });
    assert(updateDeptRes.status === 200, 'Update Department returns 200 OK');

    // 4. Test Courses
    console.log('\n--- 4. Testing Courses CRUD & Validations ---');
    const courseCode = `CRS_${timestamp.toString().slice(-4)}`;
    const courseName = `Course Test ${timestamp}`;

    const createCourseRes = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        department_id: createdDeptId,
        name: courseName,
        code: courseCode,
        duration_years: 4,
        description: 'Undergraduate Program',
        status: 'active',
      }),
    });
    const createCourseData: any = await createCourseRes.json();
    assert(createCourseRes.status === 201, 'Create Course returns 201 Created');
    const createdCourseId = createCourseData.data?.course?.id;

    // Inactive Department rejection
    // First create an inactive dept
    const inactDeptRes = await fetch(`${API_URL}/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Inactive Dept ${timestamp}`,
        code: `INACT_${timestamp.toString().slice(-4)}`,
        status: 'inactive',
      }),
    });
    const inactDeptData: any = await inactDeptRes.json();
    const inactDeptId = inactDeptData.data?.department?.id;

    const rejectInactiveDeptCourse = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        department_id: inactDeptId,
        name: `Invalid Course ${timestamp}`,
        code: `INV_${timestamp.toString().slice(-4)}`,
        duration_years: 2,
      }),
    });
    assert(
      rejectInactiveDeptCourse.status === 400,
      'Assigning course to inactive department rejected with 400 Bad Request'
    );

    // Duplicate Course Code
    const dupCourseRes = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        department_id: createdDeptId,
        name: `Unique Name ${timestamp}`,
        code: courseCode,
        duration_years: 4,
      }),
    });
    assert(dupCourseRes.status === 409, 'Duplicate Course code rejected with 409 Conflict');

    // List & Filter Courses
    const filterCourseRes = await fetch(
      `${API_URL}/courses?department_id=${createdDeptId}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const filterCourseData: any = await filterCourseRes.json();
    assert(
      filterCourseRes.status === 200 &&
        filterCourseData.data?.courses?.some((c: any) => c.id === createdCourseId),
      'Filter courses by department_id returns matching course'
    );

    // 5. Test Classes
    console.log('\n--- 5. Testing Classes CRUD & Validations ---');
    const className = `CL_${timestamp.toString().slice(-4)}`;

    const createClassRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: createdCourseId,
        name: className,
        academic_year: '2026-27',
        semester: 1,
        division: 'B',
        status: 'active',
      }),
    });
    const createClassData: any = await createClassRes.json();
    assert(createClassRes.status === 201, 'Create Class returns 201 Created');
    const createdClassId = createClassData.data?.class?.id;

    // Duplicate Class Combination
    const dupClassRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: createdCourseId,
        name: `${className}_other`,
        academic_year: '2026-27',
        semester: 1,
        division: 'B',
      }),
    });
    assert(
      dupClassRes.status === 409,
      'Duplicate Class combination (course+year+sem+div) rejected with 409 Conflict'
    );

    // List & Filter Classes
    const filterClassRes = await fetch(
      `${API_URL}/classes?course_id=${createdCourseId}&semester=1`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const filterClassData: any = await filterClassRes.json();
    assert(
      filterClassRes.status === 200 &&
        filterClassData.data?.classes?.some((cl: any) => cl.id === createdClassId),
      'Filter classes by course_id and semester returns matching class'
    );

    // 6. Test Subjects
    console.log('\n--- 6. Testing Subjects CRUD & Validations ---');
    const subjectCode = `SUB_${timestamp.toString().slice(-4)}`;
    const subjectName = `Subject Test ${timestamp}`;

    const createSubRes = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: subjectName,
        code: subjectCode,
        credits: 3,
        subject_type: 'practical',
        status: 'active',
      }),
    });
    const createSubData: any = await createSubRes.json();
    assert(createSubRes.status === 201, 'Create Subject returns 201 Created');
    const createdSubjectId = createSubData.data?.subject?.id;

    // Duplicate Subject code
    const dupSubRes = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Other Sub ${timestamp}`,
        code: subjectCode,
        credits: 3,
        subject_type: 'theory',
      }),
    });
    assert(dupSubRes.status === 409, 'Duplicate Subject code rejected with 409 Conflict');

    // Invalid subject type
    const invalidSubTypeRes = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Invalid Type Sub`,
        code: `SUB_INV_${timestamp.toString().slice(-4)}`,
        credits: 3,
        subject_type: 'invalid_option',
      }),
    });
    assert(
      invalidSubTypeRes.status === 400,
      'Invalid subject_type rejected with 400 Bad Request'
    );

    // 7. Test Teacher Assignments
    console.log('\n--- 7. Testing Teacher Assignments ---');
    // Get existing active teacher
    const teachersListRes = await fetch(`${API_URL}/teachers?limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teachersListData: any = await teachersListRes.json();
    const activeTeacherId = teachersListData.data?.teachers[0]?.id;

    assert(Boolean(activeTeacherId), 'Found active teacher for assignment test');

    const assignRes = await fetch(`${API_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        teacher_id: activeTeacherId,
        subject_id: createdSubjectId,
        class_id: createdClassId,
      }),
    });
    const assignData: any = await assignRes.json();
    assert(assignRes.status === 201, 'Assign Teacher to Subject and Class returns 201 Created');
    const createdAssignId = assignData.data?.assignment?.id;

    // Duplicate Assignment
    const dupAssignRes = await fetch(`${API_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        teacher_id: activeTeacherId,
        subject_id: createdSubjectId,
        class_id: createdClassId,
      }),
    });
    assert(dupAssignRes.status === 409, 'Duplicate Teacher Assignment rejected with 409 Conflict');

    // List Assignments
    const listAssignRes = await fetch(
      `${API_URL}/teacher-assignments?teacher_id=${activeTeacherId}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const listAssignData: any = await listAssignRes.json();
    assert(
      listAssignRes.status === 200 &&
        listAssignData.data?.assignments?.some((a: any) => a.id === createdAssignId),
      'List teacher assignments returns created assignment with joined names'
    );

    // Delete Assignment
    const deleteAssignRes = await fetch(
      `${API_URL}/teacher-assignments/${createdAssignId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );
    assert(deleteAssignRes.status === 200, 'Delete Teacher Assignment returns 200 OK');

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runAcademicTests();
