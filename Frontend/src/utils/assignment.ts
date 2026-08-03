import { authenticatedFetch } from './apiService';
import { ADMIN_API_CONFIG } from './adminConfig';
import { TEACHER_API_CONFIG } from './teacherApiConfig';

export interface AssignmentItem {
  id: number;
  code: string;
  title: string;
  academicYear: string;
  academicYearId?: number;
  class: string;
  classId?: number;
  subject: string;
  subjectId?: number;
  teacher: string;
  teacherId?: number;
  dueDate: string;
  totalStudents: number;
  submitted: number;
  status: 'Active' | 'Completed' | 'Overdue';
  is_accepting?: boolean;
  description?: string;
  createdAt?: string;
}

export interface StudentSubmissionItem {
  id: number;
  rollNo: string;
  studentName: string;
  submittedDate: string | null;
  status: 'Submitted' | 'Pending';
  fileUrl: string | null;
  fileName: string | null;
}

export interface GetAssignmentsResponse {
  totalAssignments: number;
  activeAssignments: number;
  completedAssignments: number;
  assignments: AssignmentItem[];
}

// Helper to map raw assignment item
const mapAssignmentItem = (a: any, fallbackAyId?: number | string): AssignmentItem => ({
  id: Number(a.id || a.assignment_id),
  code: a.assignment_code || `ASN-${a.id || a.assignment_id}`,
  title: a.title || a.assignment_name || 'Assignment',
  academicYear: a.academic_year || a.academicYear || 'Academic Year',
  academicYearId: Number(a.academic_year_id || a.academicYearId) || Number(fallbackAyId) || 0,
  class: a.class_name || a.className || a.schoolClass?.name || 'Class',
  classId: Number(a.school_class_id || a.schoolClassId || a.class_id),
  subject: a.subject_name || a.subjectName || a.subject?.name || 'Subject',
  subjectId: Number(a.subject_id || a.subjectId),
  teacher: a.teacher_name || a.teacherName || a.creatorName || 'Teacher',
  teacherId: Number(a.teacher_id || a.teacherId),
  dueDate: a.due_date || a.dueDate || '2026-08-30',
  totalStudents: Number(a.total_students || a.totalStudents || 0),
  submitted: Number(a.submitted_count || a.submittedCount || a.submitted || 0),
  status: a.status || 'Active',
  is_accepting: Boolean(a.is_accepting ?? a.isAccepting ?? true)
});

// ==========================================
// 1. ADMIN ASSIGNMENT APIS
// ==========================================

// GET /api/v1/assignments/overview?subjectId=1&academicYearId=1&status=Active&classId=1&teacherSubjectMappingId=
export const getAdminAssignments = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string,
  status?: string,
  teacherSubjectMappingId?: number | string
): Promise<AssignmentItem[]> => {
  const params = new URLSearchParams();
  if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '' && !isNaN(Number(academicYearId))) {
    params.append('academicYearId', String(academicYearId));
  }
  if (classId && classId !== 'All' && String(classId) !== '' && !isNaN(Number(classId))) {
    params.append('classId', String(classId));
  }
  if (subjectId && subjectId !== 'All' && String(subjectId) !== '' && !isNaN(Number(subjectId))) {
    params.append('subjectId', String(subjectId));
  }
  if (status && status !== 'All Status' && status !== 'All' && status !== '') {
    params.append('status', status);
  }
  if (teacherSubjectMappingId && teacherSubjectMappingId !== 'All' && String(teacherSubjectMappingId) !== '' && !isNaN(Number(teacherSubjectMappingId))) {
    params.append('teacherSubjectMappingId', String(teacherSubjectMappingId));
  }

  const queryStr = params.toString();
  const url = ADMIN_API_CONFIG.ASSIGNMENT.OVERVIEW(queryStr);
  
  try {
    const response = await authenticatedFetch(url);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);
      return (Array.isArray(rawList) ? rawList : []).map(a => mapAssignmentItem(a, academicYearId));
    }
  } catch (err) {
    console.warn('Error fetching admin assignments overview:', err);
  }

  return [];
};

export interface CreateAdminAssignmentPayload {
  academic_year_id: number;
  class_sections_subjects_id: number;
  title: string;
  due_date: string;
  teacher_id?: number;
  teacher_subject_mapping_id?: number;
}

// POST /api/v1/assignments/new
export const createAdminAssignment = async (payload: CreateAdminAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch(ADMIN_API_CONFIG.ASSIGNMENT.CREATE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      academic_year_id: payload.academic_year_id,
      class_sections_subjects_id: payload.class_sections_subjects_id,
      title: payload.title,
      due_date: payload.due_date,
      teacher_id: payload.teacher_id,
      teacher_subject_mapping_id: payload.teacher_subject_mapping_id,
      academicYearId: payload.academic_year_id,
      classSectionsSubjectsId: payload.class_sections_subjects_id,
      dueDate: payload.due_date,
      teacherId: payload.teacher_id,
      teacherSubjectMappingId: payload.teacher_subject_mapping_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create admin assignment');
  }
  return data.data || data;
};

export interface UpdateAdminAssignmentPayload {
  title?: string;
  due_date?: string;
  is_accepting?: boolean;
  status?: string;
  teacher_id?: number;
}

// PUT /api/v1/assignments/id/{id}
export const updateAdminAssignment = async (id: number | string, payload: UpdateAdminAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch(ADMIN_API_CONFIG.ASSIGNMENT.UPDATE(id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: payload.title,
      due_date: payload.due_date,
      dueDate: payload.due_date,
      is_accepting: payload.is_accepting,
      isAccepting: payload.is_accepting,
      status: payload.status,
      teacher_id: payload.teacher_id,
      teacherId: payload.teacher_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update admin assignment');
  }
  return data.data || data;
};

// DELETE /api/v1/assignments/id/{id}
export const deleteAdminAssignment = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(ADMIN_API_CONFIG.ASSIGNMENT.DELETE(id), {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete admin assignment');
  }
  return data.data || data;
};

// ==========================================
// 2. TEACHER CONSOLE ASSIGNMENT APIS
// ==========================================

export const getAssignmentsResponse = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string,
  status?: string
): Promise<GetAssignmentsResponse> => {
  const params = new URLSearchParams();
  if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '' && String(academicYearId) !== 'undefined') {
    params.append('academicYearId', String(academicYearId));
  }
  if (classId && classId !== 'All' && String(classId) !== '' && String(classId) !== 'undefined') {
    params.append('classId', String(classId));
  }
  if (subjectId && subjectId !== 'All' && String(subjectId) !== '' && String(subjectId) !== 'undefined') {
    params.append('subjectId', String(subjectId));
  }
  if (status && status !== 'All Status' && status !== 'All' && status !== '' && status !== 'undefined') {
    params.append('status', status);
  }

  const queryString = params.toString();
  const teacherUrl = TEACHER_API_CONFIG.ASSIGNMENTS.GET_LIST(queryString);
  const baseOverviewUrl = TEACHER_API_CONFIG.BASE_ASSIGNMENTS_OVERVIEW(queryString);

  try {
    const response = await authenticatedFetch(baseOverviewUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);

      const mappedList = Array.isArray(rawList) ? rawList.map((a: any) => mapAssignmentItem(a, academicYearId)) : [];
      return {
        totalAssignments: Number(payload.total_assignments ?? payload.totalAssignments ?? mappedList.length),
        activeAssignments: Number(payload.active_assignments ?? payload.activeAssignments ?? mappedList.filter(a => a.status === 'Active').length),
        completedAssignments: Number(payload.completed_assignments ?? payload.completedAssignments ?? mappedList.filter(a => a.status === 'Completed').length),
        assignments: mappedList
      };
    }
  } catch (err) {
    console.warn('Overview assignments endpoint query failed:', err);
  }

  try {
    const response = await authenticatedFetch(teacherUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);

      const mappedList = Array.isArray(rawList) ? rawList.map((a: any) => mapAssignmentItem(a, academicYearId)) : [];
      return {
        totalAssignments: Number(payload.total_assignments ?? payload.totalAssignments ?? mappedList.length),
        activeAssignments: Number(payload.active_assignments ?? payload.activeAssignments ?? mappedList.filter(a => a.status === 'Active').length),
        completedAssignments: Number(payload.completed_assignments ?? payload.completedAssignments ?? mappedList.filter(a => a.status === 'Completed').length),
        assignments: mappedList
      };
    }
  } catch (err) {
    console.warn('Teacher console assignments endpoint error:', err);
  }

  return {
    totalAssignments: 0,
    activeAssignments: 0,
    completedAssignments: 0,
    assignments: []
  };
};

export const createTeacherAssignment = async (payload: CreateAdminAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch(TEACHER_API_CONFIG.ASSIGNMENTS.CREATE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      academic_year_id: payload.academic_year_id,
      class_sections_subjects_id: payload.class_sections_subjects_id,
      title: payload.title,
      due_date: payload.due_date,
      teacher_subject_mapping_id: payload.teacher_subject_mapping_id,
      academicYearId: payload.academic_year_id,
      classSectionsSubjectsId: payload.class_sections_subjects_id,
      dueDate: payload.due_date,
      teacherSubjectMappingId: payload.teacher_subject_mapping_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create teacher assignment');
  }
  return data.data || data;
};

export const updateTeacherAssignment = async (id: number | string, payload: UpdateAdminAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch(TEACHER_API_CONFIG.ASSIGNMENTS.UPDATE(id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: payload.title,
      due_date: payload.due_date,
      dueDate: payload.due_date,
      is_accepting: payload.is_accepting,
      isAccepting: payload.is_accepting,
      status: payload.status,
      teacher_id: payload.teacher_id,
      teacherId: payload.teacher_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update teacher assignment');
  }
  return data.data || data;
};

export const deleteTeacherAssignment = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(TEACHER_API_CONFIG.ASSIGNMENTS.DELETE(id), {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete teacher assignment');
  }
  return data.data || data;
};

export const toggleTeacherAssignmentAccepting = async (id: number | string, isAccepting?: boolean): Promise<any> => {
  return updateTeacherAssignment(id, { is_accepting: isAccepting ?? true });
};

// GET /api/v1/teacher/console/assignments/id/{id}/submissions
export const getTeacherAssignmentSubmissions = async (assignmentId: number | string): Promise<StudentSubmissionItem[]> => {
  const url = `/api/v1/teacher/console/assignments/id/${assignmentId}/submissions`;
  try {
    const response = await authenticatedFetch(url);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.submissions || payload.students || payload.rows || []);
      if (Array.isArray(rawList)) {
        return rawList.map((s: any, idx: number) => {
          const rawStatus = (s.status || s.submission_status || (s.submitted_date || s.submittedDate ? 'Submitted' : 'Pending'));
          const isSub = String(rawStatus).toLowerCase().includes('subm') || String(rawStatus).toLowerCase() === 'true';
          
          return {
            id: Number(s.id || s.student_id || s.studentId || idx + 1),
            rollNo: String(s.roll_no || s.rollNo || s.roll_number || s.rollNumber || `STD-${100 + idx}`),
            studentName: String(s.student_name || s.studentName || s.name || 'Student'),
            submittedDate: s.submitted_date || s.submittedDate || s.created_at || (isSub ? 'Submitted' : null),
            status: isSub ? 'Submitted' : 'Pending',
            fileUrl: s.file_url || s.fileUrl || s.attachment_url || s.attachmentUrl || null,
            fileName: s.file_name || s.fileName || s.attachment_name || s.attachmentName || (isSub ? 'Homework_Submission.pdf' : null)
          };
        });
      }
    }
  } catch (err) {
    console.warn(`Failed to fetch submissions for assignment ${assignmentId}:`, err);
  }
  return [];
};

// Aliases for compatibility
export const getAssignments = getAdminAssignments;
export const createAssignment = createAdminAssignment;
export const updateAssignmentApi = updateAdminAssignment;
export const deleteAssignment = deleteAdminAssignment;
export const toggleAssignmentAcceptingApi = async (id: number | string, isAccepting?: boolean): Promise<any> => {
  return updateAdminAssignment(id, { is_accepting: isAccepting ?? true });
};
