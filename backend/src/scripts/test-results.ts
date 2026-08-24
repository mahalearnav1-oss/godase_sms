const API_URL = 'http://localhost:5000/api';

async function runResultsTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 9 Marks & Results Test Suite');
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

    // 2. Setup Academic Entities (Course, 2 Classes, 2 Subjects, Teacher Assignment, 2 Students)
    console.log('\n--- 2. Setting Up Test Hierarchy Entities ---');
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
        name: `Results Test Course ${timestamp}`,
        code: `RTC_${timestamp.toString().slice(-4)}`,
        duration_years: 4,
      }),
    });
    const courseData: any = await courseRes.json();
    const courseId = courseData.data?.course?.id;

    // Create Class A (Assigned)
    const classARes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `Res-ClassA-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 4,
        division: 'A',
      }),
    });
    const classAData: any = await classARes.json();
    const classAId = classAData.data?.class?.id;

    // Create Class B (Unassigned)
    const classBRes = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        course_id: courseId,
        name: `Res-ClassB-${timestamp.toString().slice(-4)}`,
        academic_year: '2026-27',
        semester: 4,
        division: 'B',
      }),
    });
    const classBData: any = await classBRes.json();
    const classBId = classBData.data?.class?.id;

    // Create Subject 1 (Assigned to Teacher)
    const sub1Res = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Operating Systems ${timestamp}`,
        code: `OS_${timestamp.toString().slice(-4)}`,
        credits: 4,
        subject_type: 'theory',
      }),
    });
    const sub1Data: any = await sub1Res.json();
    const sub1Id = sub1Data.data?.subject?.id;

    // Create Subject 2 (Unassigned to Teacher)
    const sub2Res = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Computer Networks ${timestamp}`,
        code: `CN_${timestamp.toString().slice(-4)}`,
        credits: 4,
        subject_type: 'theory',
      }),
    });
    const sub2Data: any = await sub2Res.json();
    const sub2Id = sub2Data.data?.subject?.id;

    // Find Teacher profile belonging to teacher@sms.com
    const teacherListRes = await fetch(`${API_URL}/teachers?search=teacher@sms.com&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teacherListData: any = await teacherListRes.json();
    const teacherProfileId = teacherListData.data?.teachers[0]?.id;

    // Assign Teacher to Subject 1 in Class A only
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

    // Create Student 1 (Enrolled in Class A)
    const stu1Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `res.stu1.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-RES1-${timestamp.toString().slice(-4)}`,
        full_name: `Result Student 1 ${timestamp}`,
        date_of_birth: '2005-01-10',
        gender: 'female',
        phone: '+91 9777711101',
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

    // Create Student 2 (Enrolled in Class A)
    const stu2Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `res.stu2.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-RES2-${timestamp.toString().slice(-4)}`,
        full_name: `Result Student 2 ${timestamp}`,
        date_of_birth: '2005-02-12',
        gender: 'male',
        phone: '+91 9777711102',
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

    // Create Student 3 (Enrolled in Class B)
    const stu3Res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        email: `res.stu3.${timestamp}@sms.com`,
        password: 'Password@123',
        student_number: `STU-RES3-${timestamp.toString().slice(-4)}`,
        full_name: `Result Student 3 ${timestamp}`,
        date_of_birth: '2005-03-15',
        gender: 'other',
        phone: '+91 9777711103',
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
      Boolean(student1Id && student2Id && student3Id && classAId && classBId && sub1Id && sub2Id),
      'Created test hierarchy entities and enrollments'
    );

    // 3. Test Exam CRUD & Validations
    console.log('\n--- 3. Testing Exam CRUD & Validations ---');

    // Invalid dates: endDate < startDate
    const badDateRes = await fetch(`${API_URL}/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Invalid Date Exam',
        academicYear: '2026-27',
        classId: classAId,
        examType: 'midterm',
        startDate: '2026-10-20',
        endDate: '2026-10-10', // earlier than start
      }),
    });
    assert(badDateRes.status === 400, 'Exam with endDate < startDate rejected with 400 Bad Request');

    // Invalid exam type
    const badTypeRes = await fetch(`${API_URL}/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Invalid Type Exam',
        academicYear: '2026-27',
        classId: classAId,
        examType: 'invalid_exam_type',
        startDate: '2026-10-10',
        endDate: '2026-10-20',
      }),
    });
    assert(badTypeRes.status === 400, 'Invalid exam type rejected with 400 Bad Request');

    // Create Valid Exam for Class A
    const examRes = await fetch(`${API_URL}/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Semester 4 Midterm Exam ${timestamp}`,
        academicYear: '2026-27',
        classId: classAId,
        examType: 'midterm',
        startDate: '2026-10-10',
        endDate: '2026-10-20',
      }),
    });
    const examData: any = await examRes.json();
    assert(examRes.status === 201, 'Create Exam returns 201 Created');
    const examId = examData.data?.exam?.id;
    assert(examData.data?.exam?.status === 'draft', 'Newly created exam defaults to draft status');

    // Update Exam
    const updateExamRes = await fetch(`${API_URL}/exams/${examId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: `Semester 4 Midterm Exam (Updated) ${timestamp}`,
      }),
    });
    const updateExamData: any = await updateExamRes.json();
    assert(
      updateExamRes.status === 200 &&
        updateExamData.data?.exam?.name.includes('(Updated)'),
      'Update Exam modifies name successfully (200 OK)'
    );

    // 4. Test Exam Subjects Configuration
    console.log('\n--- 4. Testing Exam Subjects Configuration ---');

    // Add Subject 1 (Max 100, Pass 40)
    const addSub1Res = await fetch(`${API_URL}/exams/${examId}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        subjectId: sub1Id,
        maxMarks: 100,
        passingMarks: 40,
      }),
    });
    assert(addSub1Res.status === 201, 'Added Subject 1 to Exam (Max 100, Pass 40)');

    // Add Subject 2 (Max 50, Pass 20)
    const addSub2Res = await fetch(`${API_URL}/exams/${examId}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        subjectId: sub2Id,
        maxMarks: 50,
        passingMarks: 20,
      }),
    });
    assert(addSub2Res.status === 201, 'Added Subject 2 to Exam (Max 50, Pass 20)');

    // Duplicate Subject in Exam Rejection
    const dupSubRes = await fetch(`${API_URL}/exams/${examId}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        subjectId: sub1Id,
        maxMarks: 100,
        passingMarks: 40,
      }),
    });
    assert(dupSubRes.status === 409, 'Duplicate subject in exam rejected with 409 Conflict');

    // Passing marks > max marks rejection
    const invalidPassRes = await fetch(`${API_URL}/exams/${examId}/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        subjectId: 99999,
        maxMarks: 50,
        passingMarks: 60, // passing > max
      }),
    });
    assert(invalidPassRes.status === 400, 'passingMarks > maxMarks rejected with 400 Bad Request');

    // 5. Test Marks Entry & Business Rules
    console.log('\n--- 5. Testing Marks Entry & Business Rules ---');

    // Rule 1: Student not enrolled in class
    const badClassStuRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student3Id, // Enrolled in Class B
        subjectId: sub1Id,
        marksObtained: 85,
      }),
    });
    assert(
      badClassStuRes.status === 400,
      'Marks entry for student of another class rejected with 400 Bad Request'
    );

    // Rule 2: Marks obtained > max marks
    const overMaxMarksRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student1Id,
        subjectId: sub2Id, // Max marks is 50
        marksObtained: 55, // Greater than 50
      }),
    });
    assert(
      overMaxMarksRes.status === 400,
      'Marks obtained exceeding maxMarks rejected with 400 Bad Request'
    );

    // Negative marks rejection
    const negativeMarksRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student1Id,
        subjectId: sub1Id,
        marksObtained: -10,
      }),
    });
    assert(negativeMarksRes.status === 400, 'Negative marks rejected with 400 Bad Request');

    // 6. Test Teacher Boundary Permissions
    console.log('\n--- 6. Testing Teacher RBAC Boundaries ---');

    // Teacher cannot enter marks for unassigned Subject 2
    const teacherUnassignedMarkRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student1Id,
        subjectId: sub2Id, // Unassigned to teacher
        marksObtained: 35,
      }),
    });
    assert(
      teacherUnassignedMarkRes.status === 403 || teacherUnassignedMarkRes.status === 400,
      'Teacher entering marks for unassigned subject rejected with 403 Forbidden'
    );

    // Teacher can enter marks for assigned Subject 1 in Class A
    const teacherMarkRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student1Id,
        subjectId: sub1Id,
        marksObtained: 92.5,
        remarks: 'Outstanding performance',
      }),
    });
    const teacherMarkData: any = await teacherMarkRes.json();
    assert(
      teacherMarkRes.status === 201 &&
        teacherMarkData.data?.mark?.marks_obtained === 92.5 &&
        teacherMarkData.data?.mark?.grade === 'A+',
      'Teacher enters marks for assigned Subject 1 (201 Created, Grade A+)'
    );
    const createdMarkId = teacherMarkData.data?.mark?.id;

    // Duplicate marks rejection
    const dupMarkRes = await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student1Id,
        subjectId: sub1Id,
        marksObtained: 80,
      }),
    });
    assert(dupMarkRes.status === 409, 'Duplicate marks record rejected with 409 Conflict');

    // 7. Test Bulk Marks Transaction
    console.log('\n--- 7. Testing Bulk Marks Transaction ---');

    // Bulk rejection if one student not in class (atomic rollback)
    const badBulkRes = await fetch(`${API_URL}/marks/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        subjectId: sub2Id,
        records: [
          { studentId: student1Id, marksObtained: 42 },
          { studentId: student3Id, marksObtained: 38 }, // Not enrolled in Class A
        ],
      }),
    });
    assert(
      badBulkRes.status === 400,
      'Bulk marks with ineligible student rejected with 400 Bad Request'
    );

    // Valid Bulk Marks Entry for Subject 2
    const validBulkRes = await fetch(`${API_URL}/marks/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        subjectId: sub2Id,
        records: [
          { studentId: student1Id, marksObtained: 45, remarks: 'Excellent' }, // 45/50 = 90% (PASS)
          { studentId: student2Id, marksObtained: 15, remarks: 'Needs help' }, // 15/50 = 30% (FAIL, pass is 20)
        ],
      }),
    });
    const validBulkData: any = await validBulkRes.json();
    assert(validBulkRes.status === 201, 'Bulk marks recorded successfully (201 Created)');
    assert(validBulkData.data?.count === 2, 'Bulk marks returned count of 2 records');

    // Admin enters marks for Student 2 in Subject 1 (39/100 -> FAIL)
    await fetch(`${API_URL}/marks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        examId,
        studentId: student2Id,
        subjectId: sub1Id,
        marksObtained: 39, // Just below pass mark of 40
      }),
    });

    // 8. Test Result Publication Isolation & Student Access
    console.log('\n--- 8. Testing Result Publication Isolation ---');

    // Draft exam results cannot be viewed by student
    const studentDraftResultRes = await fetch(`${API_URL}/results/student/${student1Id}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    // In our service, draft exams are omitted from student result list
    const studentDraftData: any = await studentDraftResultRes.json();
    const draftResults = studentDraftData.data?.results || [];
    const hasDraftExam = draftResults.some((r: any) => r.exam.id === examId);
    assert(!hasDraftExam, 'Student cannot view draft exam results (hidden from student portal)');

    // Admin publishes exam
    const publishRes = await fetch(`${API_URL}/exams/${examId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'published' }),
    });
    assert(publishRes.status === 200, 'Admin publishes exam results (status=published)');

    // 9. Test Results Calculations & Grade Evaluation
    console.log('\n--- 9. Testing Results Calculations & Grade Verification ---');

    // Check Student 1 Results:
    // Sub 1: 92.5 / 100 -> 92.5%, Grade A+, PASS
    // Sub 2: 45 / 50 -> 90%, Grade A+, PASS
    // Total: 137.5 / 150 = 91.67%, Overall Grade: A+, Status: PASS
    const stu1ResultRes = await fetch(`${API_URL}/results/student/${student1Id}?examId=${examId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const stu1ResultData: any = await stu1ResultRes.json();
    const stu1Result = stu1ResultData.data?.result;
    assert(
      stu1Result &&
        stu1Result.summary.totalMarks === 137.5 &&
        stu1Result.summary.maxMarks === 150 &&
        stu1Result.summary.percentage === 91.67 &&
        stu1Result.summary.grade === 'A+' &&
        stu1Result.summary.status === 'PASS',
      `Student 1 calculated correctly: Total=137.5/150, Pct=91.67%, Grade=A+, Status=PASS`
    );

    // Check Student 2 Results (Edge Cases & Failed Subject):
    // Sub 1: 39 / 100 -> 39%, Grade F, FAIL (passing is 40)
    // Sub 2: 15 / 50 -> 30%, Grade F, FAIL (passing is 20)
    // Total: 54 / 150 = 36%, Overall Grade: F, Status: FAIL
    const stu2ResultRes = await fetch(`${API_URL}/results/student/${student2Id}?examId=${examId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const stu2ResultData: any = await stu2ResultRes.json();
    const stu2Result = stu2ResultData.data?.result;
    assert(
      stu2Result &&
        stu2Result.summary.totalMarks === 54 &&
        stu2Result.summary.maxMarks === 150 &&
        stu2Result.summary.percentage === 36 &&
        stu2Result.summary.grade === 'F' &&
        stu2Result.summary.status === 'FAIL',
      `Student 2 calculated correctly: Total=54/150, Pct=36%, Grade=F, Status=FAIL`
    );

    // 10. Test Result Summary API
    console.log('\n--- 10. Testing Result Summary API ---');
    const summaryRes = await fetch(`${API_URL}/results/summary?examId=${examId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const summaryData: any = await summaryRes.json();
    const sum = summaryData.data;
    assert(
      sum &&
        sum.totalStudents === 2 &&
        sum.passed === 1 &&
        sum.failed === 1 &&
        sum.highestPercentage === 91.67 &&
        sum.lowestPercentage === 36,
      `Result Summary verified: totalStudents=${sum.totalStudents}, passed=${sum.passed}, failed=${sum.failed}, highest=${sum.highestPercentage}%, lowest=${sum.lowestPercentage}%`
    );

    // 11. Test Safe Deletion of Exam Subject
    console.log('\n--- 11. Testing Exam Subject Removal Safeguard ---');
    const deleteSubRes = await fetch(`${API_URL}/exams/${examId}/subjects/${sub1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(
      deleteSubRes.status === 400,
      'Removing exam subject with existing marks blocked with 400 Bad Request'
    );

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal test error:', error?.message || error);
  }
}

runResultsTests();
