import { authenticatedFetch } from './apiService';

export interface DaySlot {
  slot_id?: number;
  subject_id?: number;
  subject_name?: string;
  teacher_id?: number | null;
  teacher_name?: string | null;
  room_no?: string | null;
  class_section_subject_id?: number;
}


export interface PeriodItem {
  period_id: number;
  period_name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
  sequence_order: number;
  days?: Record<string, DaySlot>;
}

export interface GridData {
  class_id: number;
  class_name: string;
  section_id?: number | null;
  section_name?: string | null;
  periods: PeriodItem[];
}

export interface CreatePeriodPayload {
  academic_year_id: number;
  school_class_id: number;
  period_name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
  sequence_order: number;
}

export interface UpdatePeriodPayload {
  period_name: string;
  start_time: string;
  end_time: string;
}

export interface AssignSlotPayload {
  school_class_id: number;
  time_period_id: number;
  day_of_week: string; // e.g. "MONDAY", "TUESDAY"
  class_section_subject_id: number;
  teacher_id?: number;
}

export const getTimetableGrid = async (classId: number | string): Promise<GridData> => {
  const response = await authenticatedFetch(`/api/v1/admin/timetable/grid?classId=${classId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch timetable grid');
  }
  return data.data || data;
};

export const createPeriod = async (payload: CreatePeriodPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/timetable/period/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create time period');
  }
  return data.data || data;
};

export const updatePeriod = async (id: number | string, payload: UpdatePeriodPayload): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/timetable/period/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update time period');
  }
  return data.data || data;
};

export const deletePeriod = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/timetable/period/id/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete time period');
  }
  return data.data || data;
};

export const assignSlot = async (payload: AssignSlotPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/timetable/slot/assign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to assign timetable slot');
  }
  return data.data || data;
};



export const deleteSlot = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/timetable/slot/id/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete timetable slot');
  }
  return data.data || data;
};
