import { authenticatedFetch } from './apiService';

export const getAllSubjects = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/public/subject/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch subjects');
  }
  return data;
};

export const createSubject = async (payload: { subject_name: string; is_active?: boolean }): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/public/subject/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create subject');
  }
  return data;
};

export const getAllClasses = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/class-name/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch classes');
  }
  return data;
};

export const createClass = async (payload: any): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/class-name/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create class');
  }
  return data;
};
