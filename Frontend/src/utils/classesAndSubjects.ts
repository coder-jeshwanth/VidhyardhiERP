import { authenticatedFetch } from './apiService';

export const getAllSubjects = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/public/subject/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch subjects');
  }
  return data;
};

export const createSubject = async (payload: { subject_name: string }): Promise<any> => {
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

export const updateClass = async (id: number | string, payload: any): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/class-name/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update class');
  }
  return data;
};

export const deleteClass = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/class-name/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete class');
  }
  return data;
};

export const updateSubject = async (id: number | string, payload: { subject_name: string }): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/public/subject/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update subject');
  }
  return data;
};

export const deleteSubject = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/public/subject/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete subject');
  }
  return data;
};

export const getClassSummaryByAcademicYear = async (academicYearId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/class-name/summary?academicYearId=${academicYearId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch class summary');
  }
  return data;
};

export const getSubjectsByClassId = async (classId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/public/subject/by-class/${classId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch subjects for class');
  }
  return data;
};

export const getTeacherAcademicYears = async (): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/teacher/console/academic-years');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher academic years');
  }
  return data.data || data;
};

export const getTeacherClasses = async (academicYearId?: number | string): Promise<any> => {
  const query = academicYearId && academicYearId !== 'All' ? `?academicYearId=${academicYearId}` : '';
  const response = await authenticatedFetch(`/api/v1/teacher/console/classes${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher classes');
  }
  return data.data || data;
};

export const getTeacherClassSubjects = async (classId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/class/${classId}/subjects`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch class subjects');
  }
  return data.data || data;
};


