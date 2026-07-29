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

const STORAGE_KEY = 'vidhyardhi_assignments_store';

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

// 1. Get All Assignments
export const getAssignments = async (): Promise<AssignmentItem[]> => {
  try {
    const res = await authenticatedFetch('/api/v1/assignments/overview');
    if (res.ok) {
      const data = await res.json();
      const list = data.data?.assignments || (Array.isArray(data.data) ? data.data : []);
      if (Array.isArray(list) && list.length > 0) {
        return list.map((a: any) => ({
          id: a.id,
          code: `ASN-${String(a.id).padStart(4, '0')}`,
          title: a.title,
          academicYear: a.academic_year || '2025-2026',
          class: a.class_name || 'Class',
          classId: a.school_class_id,
          subject: a.subject_name || 'Subject',
          subjectId: a.subject_id,
          teacher: a.teacher_name || 'Teacher',
          teacherId: a.teacher_id,
          dueDate: a.due_date,
          totalStudents: a.total_students || 0,
          submitted: a.submitted_count || 0,
          status: a.status || 'Active',
          is_accepting: a.is_accepting !== false
        }));
      }
    }
  } catch (e) {
    console.warn('Could not fetch assignments from API, checking store:', e);
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: AssignmentItem[] = JSON.parse(raw);
      return parsed.map(a => ({
        ...a,
        is_accepting: a.is_accepting !== false,
        status: calculateAssignmentStatus(a.dueDate, a.submitted, a.totalStudents)
      }));
    }
  } catch (e) {
    console.warn('Could not read assignments store:', e);
  }
  return [];
};

// 2. Create Assignment
export const createAssignment = async (payload: {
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
  totalStudents?: number;
  description?: string;
}): Promise<AssignmentItem> => {
  const existing = await getAssignments();
  const nextId = existing.length > 0 ? Math.max(...existing.map(a => a.id)) + 1 : 1;
  const code = `ASN-${String(nextId).padStart(4, '0')}`;
  
  const total = payload.totalStudents || 0;
  const status = calculateAssignmentStatus(payload.dueDate, 0, total);

  const newAssignment: AssignmentItem = {
    id: nextId,
    code,
    title: payload.title,
    academicYear: payload.academicYear,
    academicYearId: payload.academicYearId,
    class: payload.class,
    classId: payload.classId,
    subject: payload.subject,
    subjectId: payload.subjectId,
    teacher: payload.teacher,
    teacherId: payload.teacherId,
    dueDate: payload.dueDate,
    totalStudents: total,
    submitted: 0,
    status,
    description: payload.description || '',
    createdAt: new Date().toISOString().split('T')[0]
  };

  const updated = [newAssignment, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Could not save assignment to store:', e);
  }

  return newAssignment;
};

// 3. Update Assignment
export const updateAssignmentApi = async (
  id: number | string, 
  payload: { title?: string; due_date?: string; teacher_id?: number; is_accepting?: boolean }
): Promise<any> => {
  try {
    const res = await authenticatedFetch(`/api/v1/assignments/id/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('API update failed, updating store:', e);
  }

  const existing = await getAssignments();
  const updated = existing.map(a => {
    if (a.id === Number(id)) {
      return {
        ...a,
        title: payload.title !== undefined ? payload.title : a.title,
        dueDate: payload.due_date !== undefined ? payload.due_date : a.dueDate,
        teacherId: payload.teacher_id !== undefined ? payload.teacher_id : a.teacherId,
        is_accepting: payload.is_accepting !== undefined ? payload.is_accepting : a.is_accepting
      };
    }
    return a;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return true;
};

// 4. Toggle Accepting Submissions
export const toggleAssignmentAcceptingApi = async (id: number | string): Promise<any> => {
  try {
    const res = await authenticatedFetch(`/api/v1/assignments/id/${id}/toggle-accepting`, {
      method: 'PUT'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('API toggle failed, updating store:', e);
  }

  const existing = await getAssignments();
  const updated = existing.map(a => {
    if (a.id === Number(id)) {
      return { ...a, is_accepting: !(a.is_accepting !== false) };
    }
    return a;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return true;
};

// 5. Delete Assignment
export const deleteAssignment = async (id: number): Promise<boolean> => {
  const existing = await getAssignments();
  const updated = existing.filter(a => a.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Could not save updated assignments list:', e);
  }
  return true;
};
