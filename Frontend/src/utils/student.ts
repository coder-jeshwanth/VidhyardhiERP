import { authenticatedFetch } from './apiService';

export const getAllStudents = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/student/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch students');
  }
  return data;
};

export const createStudent = async (payload: any): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/student/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create student');
  }
  return data;
};

export const updateStudent = async (id: number | string, payload: any): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/student/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update student');
  }
  return data;
};

export const getStudentsByClass = async (classId: number | string): Promise<any> => {
  try {
    const response = await authenticatedFetch(`/api/v1/admin/student/class/${classId}`);
    const data = await response.json();
    if (!response.ok) {
      return [];
    }
    return data.students || data.data || data.message || (Array.isArray(data) ? data : []);
  } catch (e) {
    console.warn(`Could not fetch students for class ${classId}:`, e);
    return [];
  }
};

export const deleteStudent = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/student/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete student');
  }
  return data;
};

export const getTeacherStudentsOverview = async (academicYearId?: number | string): Promise<any> => {
  const query = academicYearId && academicYearId !== 'All' ? `?academicYearId=${academicYearId}` : '';
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/overview${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher students overview');
  }
  return data.data || data;
};

export const getTeacherClassRoster = async (classId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/class/${classId}/roster`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch class roster');
  }
  return data.data || data;
};

export const getTeacherStudentDetails = async (studentId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/${studentId}/details`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch student details');
  }
  return data.data || data;
};

export interface ParentAcademicRecord {
  student_id: number;
  class_id: number;
  class_name: string;
  academic_year_id: number;
  academic_year: string;
}

export interface ParentSubjectMark {
  name: string;
  marks: number;
  total: number;
  grade: string;
  percentage: number;
}

export interface ParentAssessmentItem {
  id: string;
  name: string;
  type: string;
  date: string;
  isRecent: boolean;
  totalMarks: number;
  totalObtained: number;
  percentage: number;
  subjects: ParentSubjectMark[];
  recent?: boolean;
}

export const getParentAcademicRecords = async (studentId: number | string): Promise<ParentAcademicRecord[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/academic-records?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch academic records');
  }
  return data.data || data;
};

export const getParentAssessments = async (studentId: number | string): Promise<ParentAssessmentItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/assessments?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent assessments');
  }
  return data.data || data;
};




