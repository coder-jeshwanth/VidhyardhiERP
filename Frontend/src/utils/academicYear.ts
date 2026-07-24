import { authenticatedFetch } from './apiService';

export const getAllAcademicYears = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/academic-year/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch academic years');
  }
  return data;
};

export const createAcademicYear = async (payload: { from_timestamp: string; to_timestamp: string; is_active?: boolean }): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/academic-year/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create academic year');
  }
  return data;
};

export const updateAcademicYear = async (id: number | string, payload: { from_timestamp?: string; to_timestamp?: string; is_active?: boolean }): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/academic-year/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update academic year');
  }
  return data;
};
