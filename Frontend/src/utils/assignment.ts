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

// 1. Get All Assignments from API
export const getAssignments = async (): Promise<AssignmentItem[]> => {
  const res = await authenticatedFetch('/api/v1/assignments/overview');
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch assignments');
  }
  const list = data.data?.assignments || (Array.isArray(data.data) ? data.data : []);
  if (!Array.isArray(list)) return [];
  return list.map((a: any) => ({
    id: a.id,
    code: `ASN-${String(a.id).padStart(4, '0')}`,
    title: a.title,
    academicYear: a.academic_year || '',
    academicYearId: a.academic_year_id,
    class: a.class_name || '',
    classId: a.school_class_id,
    subject: a.subject_name || '',
    subjectId: a.subject_id,
    teacher: a.teacher_name || '',
    teacherId: a.teacher_id,
    dueDate: a.due_date,
    totalStudents: a.total_students || 0,
    submitted: a.submitted_count || 0,
    status: a.status || calculateAssignmentStatus(a.due_date, a.submitted_count || 0, a.total_students || 0),
    is_accepting: a.is_accepting !== false,
    createdAt: a.created_at || ''
  }));
};

// 2. Create Assignment — POST to backend (stores in database, NOT localStorage)
export const createAssignment = async (payload: {
  title: string;
  academic_year_id: number;
  teacher_subject_mapping_id: number;
  class_sections_subjects_id: number;
  due_date: string;
}): Promise<any> => {
  const res = await authenticatedFetch('/api/v1/assignments/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to create assignment');
  }
  return data;
};

// 3. Update Assignment — PUT to backend
export const updateAssignmentApi = async (
  id: number | string,
  payload: { title?: string; due_date?: string; teacher_id?: number; is_accepting?: boolean }
): Promise<any> => {
  const res = await authenticatedFetch(`/api/v1/assignments/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update assignment');
  }
  return data;
};

// 4. Toggle Accepting Submissions — PUT to backend
export const toggleAssignmentAcceptingApi = async (id: number | string): Promise<any> => {
  const res = await authenticatedFetch(`/api/v1/assignments/id/${id}/toggle-accepting`, {
    method: 'PUT'
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to toggle accepting status');
  }
  return data;
};

// 5. Delete Assignment — DELETE from backend
export const deleteAssignment = async (id: number): Promise<boolean> => {
  const res = await authenticatedFetch(`/api/v1/assignments/id/${id}`, {
    method: 'DELETE'
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to delete assignment');
  }
  return true;
};
