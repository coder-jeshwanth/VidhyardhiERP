import { authenticatedFetch } from './apiService';

export interface MarkItem {
  id: number;
  assessment_id: number;
  assessment_name: string;
  student_id: number;
  roll_no: string;
  student_name: string;
  class_id: number;
  class_name: string;
  subject_id: number;
  subject_name: string;
  obtained_marks: number;
  grade?: string;
}


export interface CreateMarkPayload {
  assessment_id: number;
  student_id: number;
  class_id: number;
  subject_id: number;
  obtained_marks: number;
}

export interface UpdateMarkPayload {
  obtained_marks: number;
}

export const getAllMarks = async (): Promise<MarkItem[]> => {
  const response = await authenticatedFetch('/api/v1/admin/marks/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch all marks');
  }
  return data.data || data;
};

export const getMarkById = async (id: number | string): Promise<MarkItem> => {
  const response = await authenticatedFetch(`/api/v1/admin/marks/id/${id}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch mark by ID');
  }
  return data.data || data;
};

export const filterMarks = async (studentId?: number | string, assessmentId?: number | string): Promise<MarkItem[]> => {
  const queryParams = new URLSearchParams();
  if (studentId) queryParams.append('studentId', String(studentId));
  if (assessmentId) queryParams.append('assessmentId', String(assessmentId));

  const response = await authenticatedFetch(`/api/v1/admin/marks/filter?${queryParams.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to filter marks');
  }
  return data.data || data;
};

export const createMark = async (payload: CreateMarkPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/marks/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create mark');
  }
  return data;
};

export const updateMark = async (id: number | string, payload: UpdateMarkPayload): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/marks/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update mark');
  }
  return data;
};

export const deleteMark = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/marks/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete mark');
  }
  return data;
};
