import { authenticatedFetch } from './apiService';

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

// Helper to calculate status based on due date
export const calculateAssignmentStatus = (dueDateStr: string, submitted: number, totalStudents: number): 'Active' | 'Completed' | 'Overdue' => {
  if (totalStudents > 0 && submitted >= totalStudents) {
    return 'Completed';
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  if (!isNaN(due.getTime()) && due < today) {
    return 'Overdue';
  }
  return 'Active';
};

export interface GetAssignmentsResponse {
  totalAssignments: number;
  activeAssignments: number;
  completedAssignments: number;
  assignments: AssignmentItem[];
}

export const getAssignmentsResponse = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string,
  status?: string
): Promise<GetAssignmentsResponse> => {
  const params = new URLSearchParams();
  
  if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '') {
    params.append('academicYearId', String(academicYearId));
  }

  if (classId && classId !== 'All' && String(classId) !== '') {
    params.append('classId', String(classId));
  }

  if (subjectId && subjectId !== 'All' && String(subjectId) !== '') {
    params.append('subjectId', String(subjectId));
  }

  if (status && status !== 'All Status' && status !== 'All' && status !== '') {
    params.append('status', status);
  }

  const queryString = params.toString();
  const teacherUrl = `/api/v1/teacher/console/assignments${queryString ? `?${queryString}` : ''}`;
  const baseOverviewUrl = `/api/v1/assignments/overview${queryString ? `?${queryString}` : ''}`;
  // Final fallback — no AY/class/subject filter, fetch all assignments for this teacher
  const baseOverviewAllUrl = `/api/v1/assignments/overview`;

  // Helper to map a raw assignment item from any endpoint
  const mapItem = (a: any, fallbackAyId?: number | string): AssignmentItem => ({
    id: Number(a.id || a.assignment_id),
    code: a.assignment_code || `ASN-${a.id || a.assignment_id}`,
    title: a.title || a.assignment_name || 'Assignment',
    academicYear: a.academic_year || a.academicYear || 'Academic Year',
    // If backend doesn't return academicYearId (common with AssignmentResponseDto),
    // fall back to the AY that was requested so client-side filter works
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

  // 1. Try Teacher Console Endpoint first
  try {
    const response = await authenticatedFetch(teacherUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);

      if (Array.isArray(rawList) && rawList.length > 0) {
        const mappedList = rawList.map((a: any) => mapItem(a, academicYearId));
        return {
          totalAssignments: Number(payload.total_assignments ?? payload.totalAssignments ?? mappedList.length),
          activeAssignments: Number(payload.active_assignments ?? payload.activeAssignments ?? mappedList.filter(a => a.status === 'Active').length),
          completedAssignments: Number(payload.completed_assignments ?? payload.completedAssignments ?? mappedList.filter(a => a.status === 'Completed').length),
          assignments: mappedList
        };
      }
    }
  } catch (err) {
    console.warn('Error querying teacher console assignments, trying base overview fallback:', err);
  }

  // 2. Fallback to /api/v1/assignments/overview WITH filters
  try {
    const response = await authenticatedFetch(baseOverviewUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);

      if (Array.isArray(rawList) && rawList.length > 0) {
        const mappedList = rawList.map((a: any) => mapItem(a, academicYearId));
        return {
          totalAssignments: Number(payload.total_assignments ?? payload.totalAssignments ?? mappedList.length),
          activeAssignments: Number(payload.active_assignments ?? payload.activeAssignments ?? mappedList.filter(a => a.status === 'Active').length),
          completedAssignments: Number(payload.completed_assignments ?? payload.completedAssignments ?? mappedList.filter(a => a.status === 'Completed').length),
          assignments: mappedList
        };
      }
    }
  } catch (err) {
    console.warn('Error fetching filtered overview assignments, trying unfiltered fallback:', err);
  }

  // 3. Final fallback — fetch ALL assignments (no AY/class/subject filter) and let client-side filter handle it.
  // This handles cases where the backend doesn't return academic_year_id in the DTO,
  // causing AY-filtered API calls to return 0 results even though data exists.
  try {
    const response = await authenticatedFetch(baseOverviewAllUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawList = Array.isArray(payload) ? payload : (payload.assignments || payload.rows || []);

      if (Array.isArray(rawList) && rawList.length > 0) {
        // Tag each item with the requested AY so client-side filter can match it.
        // The client-side filteredAssignments in the component will apply class/subject/search filters.
        const mappedList = rawList.map((a: any) => mapItem(a, academicYearId));
        return {
          totalAssignments: mappedList.length,
          activeAssignments: mappedList.filter(a => a.status === 'Active').length,
          completedAssignments: mappedList.filter(a => a.status === 'Completed').length,
          assignments: mappedList
        };
      }
    }
  } catch (err) {
    console.error('Error fetching base overview assignments (unfiltered):', err);
  }

  return {
    totalAssignments: 0,
    activeAssignments: 0,
    completedAssignments: 0,
    assignments: []
  };

};

// 1. Get All Assignments from API
export const getAssignments = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string,
  status?: string
): Promise<AssignmentItem[]> => {
  const res = await getAssignmentsResponse(academicYearId, classId, subjectId, status);
  return res.assignments;
};

// 2. Create Assignment Payload
export interface CreateTeacherAssignmentPayload {
  academic_year_id: number;
  class_sections_subjects_id: number;
  title: string;
  due_date: string;
  teacher_subject_mapping_id?: number;
}

export const createAssignment = async (payload: CreateTeacherAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/teacher/console/assignments/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      academicYearId: payload.academic_year_id,
      classSectionsSubjectsId: payload.class_sections_subjects_id,
      title: payload.title,
      dueDate: payload.due_date,
      teacherSubjectMappingId: payload.teacher_subject_mapping_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create assignment');
  }
  return data.data || data;
};

// 3. Update Assignment Payload
export interface UpdateTeacherAssignmentPayload {
  title?: string;
  due_date?: string;
  is_accepting?: boolean;
  status?: string;
  teacher_id?: number;
}

export const updateAssignmentApi = async (id: number | string, payload: UpdateTeacherAssignmentPayload): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/assignments/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: payload.title,
      dueDate: payload.due_date,
      isAccepting: payload.is_accepting,
      status: payload.status,
      teacherId: payload.teacher_id
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update assignment');
  }
  return data.data || data;
};

export const toggleAssignmentAcceptingApi = async (id: number | string, isAccepting?: boolean): Promise<any> => {
  return updateAssignmentApi(id, { is_accepting: isAccepting ?? true });
};

export const deleteAssignment = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/assignments/id/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete assignment');
  }
  return data.data || data;
};
