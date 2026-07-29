import { authenticatedFetch } from './apiService';

export const getAllTeachers = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/teacher/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teachers');
  }
  return data;
};

export const createTeacher = async (payload: any): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/teacher/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create teacher');
  }
  return data;
};

export const updateTeacher = async (id: number | string, payload: any): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/teacher/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update teacher');
  }
  return data;
};

export const deleteTeacher = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/teacher/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete teacher');
  }
  return data;
};

export interface PromoteTeacherPayload {
  from_academic_year_id: number;
  to_academic_year_id: number;
  teacher_id?: number;
  teacher_ids?: number[];
}

export const promoteTeachers = async (payload: PromoteTeacherPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/teacher/promote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to promote teacher(s)');
  }
  return data;
};

export const getTeachersByAcademicYear = async (academicYearId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teachers for academic year');
  }
  return data;
};
