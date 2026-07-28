import { authenticatedFetch } from './apiService';

export const getAllAcademicYears = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/academic-year/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch academic years');
  }
  return data;
};

export const createAcademicYear = async (payload: { from_timestamp: string; to_timestamp: string }): Promise<any> => {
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

export const updateAcademicYear = async (id: number | string, payload: { from_timestamp?: string; to_timestamp?: string }): Promise<any> => {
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

export const getCurrentAcademicYear = (list: any[]): any => {
  if (!Array.isArray(list) || list.length === 0) return null;
  const now = Date.now();
  // Check exact timestamp range
  const currentByDate = list.find((ay: any) => {
    if (!ay.from_timestamp || !ay.to_timestamp) return false;
    const from = new Date(ay.from_timestamp).getTime();
    const to = new Date(ay.to_timestamp).getTime();
    return now >= from && now <= to;
  });
  if (currentByDate) return currentByDate;

  // Fallback: match current calendar year string in timestamps or title/label
  const currentYearStr = new Date().getFullYear().toString();
  const currentByStr = list.find((ay: any) => {
    if (ay.from_timestamp && new Date(ay.from_timestamp).getFullYear().toString() === currentYearStr) return true;
    if (ay.title && typeof ay.title === 'string' && ay.title.includes(currentYearStr)) return true;
    if (ay.label && typeof ay.label === 'string' && ay.label.includes(currentYearStr)) return true;
    return false;
  });
  if (currentByStr) return currentByStr;

  // Fallback: return the first item in the list
  return list[0];
};
