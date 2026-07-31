import { authenticatedFetch } from './apiService';
import { API_CONFIG } from './apiConfig';

export const getAllAcademicYears = async (): Promise<any> => {
  try {
    const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.ACADEMIC_YEAR.GET_ALL);
    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (e) {
    console.warn('Primary admin academic year fetch failed, trying fallback route:', e);
  }

  try {
    const response = await authenticatedFetch('/api/v1/public/academic-year/all');
    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (e) {
    console.warn('Public academic year fetch failed:', e);
  }

  const response = await authenticatedFetch('/api/v1/academic-year/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch academic years');
  }
  return data;
};

export const createAcademicYear = async (payload: { from_timestamp: string; to_timestamp: string }): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.ACADEMIC_YEAR.CREATE, {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.ACADEMIC_YEAR.UPDATE === 'function'
    ? API_CONFIG.ENDPOINTS.ACADEMIC_YEAR.UPDATE(id)
    : `/api/v1/admin/academic-year/id/${id}`;
  const response = await authenticatedFetch(endpoint, {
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
    const fromVal = ay.from_timestamp || ay.fromTimestamp;
    const toVal = ay.to_timestamp || ay.toTimestamp;
    if (!fromVal || !toVal) return false;
    const from = new Date(fromVal).getTime();
    const to = new Date(toVal).getTime();
    return now >= from && now <= to;
  });
  if (currentByDate) return currentByDate;

  // Fallback: match current calendar year string in timestamps or title/label/name/academic_year
  const currentYearStr = new Date().getFullYear().toString();
  const currentByStr = list.find((ay: any) => {
    const fromVal = ay.from_timestamp || ay.fromTimestamp;
    if (fromVal && new Date(fromVal).getFullYear().toString() === currentYearStr) return true;
    if (ay.title && typeof ay.title === 'string' && ay.title.includes(currentYearStr)) return true;
    if (ay.label && typeof ay.label === 'string' && ay.label.includes(currentYearStr)) return true;
    if (ay.name && typeof ay.name === 'string' && ay.name.includes(currentYearStr)) return true;
    if (ay.academic_year && typeof ay.academic_year === 'string' && ay.academic_year.includes(currentYearStr)) return true;
    return false;
  });
  if (currentByStr) return currentByStr;

  // Fallback: return the last item in the list or first item
  return list[list.length - 1] || list[0];
};
