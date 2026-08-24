const API_URL = 'http://localhost:5000/api';

async function runNoticesTests() {
  console.log('====================================================');
  console.log('🧪 Starting Task 10 Notice Board Test Suite');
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

    // 2. Test Input Validations
    console.log('\n--- 2. Testing Input Validations ---');

    // Missing title
    const noTitleRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: '',
        content: 'Valid content',
        category: 'academic',
        target_audience: 'all',
        priority: 'normal',
      }),
    });
    assert(noTitleRes.status === 400, 'Missing title rejected with 400 Bad Request');

    // Invalid audience
    const badAudienceRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Valid Title',
        content: 'Valid content',
        target_audience: 'invalid_audience',
        priority: 'normal',
      }),
    });
    assert(badAudienceRes.status === 400, 'Invalid audience rejected with 400 Bad Request');

    // Invalid priority
    const badPriorityRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Valid Title',
        content: 'Valid content',
        target_audience: 'all',
        priority: 'invalid_priority',
      }),
    });
    assert(badPriorityRes.status === 400, 'Invalid priority rejected with 400 Bad Request');

    // Invalid category
    const badCategoryRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Valid Title',
        content: 'Valid content',
        category: 'invalid_category',
        target_audience: 'all',
        priority: 'normal',
      }),
    });
    assert(badCategoryRes.status === 400, 'Invalid category rejected with 400 Bad Request');

    // 3. Create Draft Notice & Verification of Draft Isolation
    console.log('\n--- 3. Testing Draft Notice Creation & Isolation ---');
    const timestamp = Date.now();

    const draftRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Draft Announcement ${timestamp}`,
        content: 'This announcement is currently in draft mode.',
        category: 'examination',
        target_audience: 'all',
        priority: 'important',
        status: 'draft',
      }),
    });
    const draftData: any = await draftRes.json();
    assert(draftRes.status === 201, 'Create Draft Notice returns 201 Created');
    const draftId = draftData.data?.notice?.id;
    assert(draftData.data?.notice?.status === 'draft', 'Notice created with status=draft');
    assert(draftData.data?.notice?.category === 'examination', 'Notice created with correct category');

    // Teacher check: Draft must NOT appear in Teacher list
    const teacherDraftRes = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const teacherDraftData: any = await teacherDraftRes.json();
    const teacherNotices = teacherDraftData.data?.notices || [];
    const teacherSeesDraft = teacherNotices.some((n: any) => n.id === draftId);
    assert(!teacherSeesDraft, 'Draft notices are completely hidden from Teacher view');

    // Student check: Draft must NOT appear in Student list
    const studentDraftRes = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const studentDraftData: any = await studentDraftRes.json();
    const studentNotices = studentDraftData.data?.notices || [];
    const studentSeesDraft = studentNotices.some((n: any) => n.id === draftId);
    assert(!studentSeesDraft, 'Draft notices are completely hidden from Student view');

    // 4. Update & Publish Notice
    console.log('\n--- 4. Testing Notice Update & Publication ---');
    const updateRes = await fetch(`${API_URL}/notices/${draftId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Published Announcement ${timestamp}`,
        content: 'Updated content for published notice.',
        category: 'academic',
      }),
    });
    assert(updateRes.status === 200, 'Update Notice returns 200 OK');

    const publishRes = await fetch(`${API_URL}/notices/${draftId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'published' }),
    });
    const publishData: any = await publishRes.json();
    assert(
      publishRes.status === 200 &&
        publishData.data?.notice?.status === 'published' &&
        publishData.data?.notice?.publish_date !== null,
      'Admin publishes notice (status=published, publish_date timestamp set)'
    );

    // 5. Cross-Audience Isolation Testing
    console.log('\n--- 5. Testing Audience Isolation ---');

    // Create Teacher-only notice
    const teacherOnlyRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Teacher Exclusive Meeting ${timestamp}`,
        content: 'Confidential faculty discussion on syllabus.',
        category: 'academic',
        target_audience: 'teachers',
        priority: 'urgent',
        status: 'published',
      }),
    });
    const teacherOnlyData: any = await teacherOnlyRes.json();
    const teacherOnlyId = teacherOnlyData.data?.notice?.id;

    // Create Student-only notice
    const studentOnlyRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Student Sports Registration ${timestamp}`,
        content: 'Annual sports day registrations are open.',
        category: 'event',
        target_audience: 'students',
        priority: 'normal',
        status: 'published',
      }),
    });
    const studentOnlyData: any = await studentOnlyRes.json();
    const studentOnlyId = studentOnlyData.data?.notice?.id;

    // Verify Teacher View
    const teacherListRes = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const teacherListData: any = await teacherListRes.json();
    const tNotices = teacherListData.data?.notices || [];
    const teacherHasTeacherNotice = tNotices.some((n: any) => n.id === teacherOnlyId);
    const teacherHasStudentNotice = tNotices.some((n: any) => n.id === studentOnlyId);
    assert(teacherHasTeacherNotice, 'Teacher can view teacher-exclusive notice');
    assert(!teacherHasStudentNotice, 'Teacher CANNOT view student-exclusive notice');

    // Verify Student View
    const studentListRes = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const studentListData: any = await studentListRes.json();
    const sNotices = studentListData.data?.notices || [];
    const studentHasStudentNotice = sNotices.some((n: any) => n.id === studentOnlyId);
    const studentHasTeacherNotice = sNotices.some((n: any) => n.id === teacherOnlyId);
    assert(studentHasStudentNotice, 'Student can view student-exclusive notice');
    assert(!studentHasTeacherNotice, 'Student CANNOT view teacher-exclusive notice');

    // 6. Test Filtering by Category, Priority & Search
    console.log('\n--- 6. Testing Filters by Category, Priority & Search ---');
    const filterCategoryRes = await fetch(`${API_URL}/notices?category=event`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const filterCategoryData: any = await filterCategoryRes.json();
    assert(
      filterCategoryRes.status === 200 && filterCategoryData.data?.notices?.every((n: any) => n.category === 'event'),
      'Filter by category=event returns only event notices'
    );

    const filterRes = await fetch(`${API_URL}/notices?priority=urgent`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const filterData: any = await filterRes.json();
    assert(
      filterRes.status === 200 && filterData.data?.notices?.every((n: any) => n.priority === 'urgent'),
      'Filter by priority=urgent returns only urgent notices'
    );

    const searchRes = await fetch(`${API_URL}/notices?search=Sports`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const searchData: any = await searchRes.json();
    assert(
      searchRes.status === 200 && searchData.data?.notices?.some((n: any) => n.id === studentOnlyId),
      'Search by keyword returns matching notice'
    );

    // 7. Test Notice Archiving
    console.log('\n--- 7. Testing Notice Archival ---');
    const archiveRes = await fetch(`${API_URL}/notices/${draftId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'archived' }),
    });
    assert(archiveRes.status === 200, 'Admin archives notice (status=archived)');

    // Archived notice hidden from student
    const studentAfterArchiveRes = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const studentAfterData: any = await studentAfterArchiveRes.json();
    const sNoticesAfter = studentAfterData.data?.notices || [];
    const studentSeesArchived = sNoticesAfter.some((n: any) => n.id === draftId);
    assert(!studentSeesArchived, 'Archived notice is hidden from Student view');

    // 8. Test RBAC Boundaries
    console.log('\n--- 8. Testing RBAC Boundaries ---');

    // Student cannot create notice
    const studentCreateRes = await fetch(`${API_URL}/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        title: 'Student Attempt',
        content: 'Content',
        target_audience: 'all',
        priority: 'normal',
      }),
    });
    assert(studentCreateRes.status === 403, 'Student cannot create notice (403 Forbidden)');

    // Teacher cannot delete notice
    const teacherDeleteRes = await fetch(`${API_URL}/notices/${draftId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert(teacherDeleteRes.status === 403, 'Teacher cannot delete notice (403 Forbidden)');

    // 9. Admin Delete Notice
    console.log('\n--- 9. Testing Admin Deletion ---');
    const deleteRes = await fetch(`${API_URL}/notices/${draftId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(deleteRes.status === 200, 'Admin deletes notice (200 OK)');

    // Clean up other test notices
    if (teacherOnlyId) {
      await fetch(`${API_URL}/notices/${teacherOnlyId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
    if (studentOnlyId) {
      await fetch(`${API_URL}/notices/${studentOnlyId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }

    console.log('\n====================================================');
    console.log(`📊 Notice Board Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');
  } catch (error: any) {
    console.error('Fatal notice test error:', error?.message || error);
  }
}

runNoticesTests();
