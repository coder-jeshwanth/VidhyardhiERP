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


