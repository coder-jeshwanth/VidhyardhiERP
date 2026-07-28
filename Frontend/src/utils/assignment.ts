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
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: AssignmentItem[] = JSON.parse(raw);
      // Re-evaluate statuses based on current date
      return parsed.map(a => ({
        ...a,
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

// 3. Delete Assignment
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
