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
