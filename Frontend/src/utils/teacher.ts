import { authenticatedFetch } from './apiService';
import { API_CONFIG } from './apiConfig';

export const getAllTeachers = async (): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.TEACHER.GET_ALL);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teachers');
  }
  return data;
};

export const createTeacher = async (payload: any): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.TEACHER.CREATE, {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.TEACHER.UPDATE === 'function'
    ? API_CONFIG.ENDPOINTS.TEACHER.UPDATE(id)
    : `/api/v1/admin/teacher/id/${id}`;
  const response = await authenticatedFetch(endpoint, {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.TEACHER.DELETE === 'function'
    ? API_CONFIG.ENDPOINTS.TEACHER.DELETE(id)
    : `/api/v1/admin/teacher/id/${id}`;
  const response = await authenticatedFetch(endpoint, {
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
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.TEACHER.PROMOTE, {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.TEACHER.BY_ACADEMIC_YEAR === 'function'
    ? API_CONFIG.ENDPOINTS.TEACHER.BY_ACADEMIC_YEAR(academicYearId)
    : `/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`;
  const response = await authenticatedFetch(endpoint);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teachers for academic year');
  }
  return data;
};

export const getTeacherDashboardData = async (academicYearId?: number | string): Promise<any> => {
  const query = academicYearId ? `?academicYearId=${academicYearId}` : '';
  const response = await authenticatedFetch(`/api/v1/teacher/console/dashboard${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher dashboard data');
  }
  return data;
};



