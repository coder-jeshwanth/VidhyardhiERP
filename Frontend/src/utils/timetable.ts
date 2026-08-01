import { authenticatedFetch } from './apiService';
import { API_CONFIG } from './apiConfig';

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

export interface TeacherTimetableCell {
  class_name?: string;
  className?: string;
  subject_name?: string;
  subjectName?: string;
  teacher_name?: string;
  teacherName?: string;
  is_class_teacher_role?: boolean;
  isClassTeacherRole?: boolean;
  is_break?: boolean;
  isBreak?: boolean;
  label?: string;
}

export interface TeacherTimetablePeriod {
  period_id?: number;
  periodId?: number;
  period_name?: string;
  periodName?: string;
  time_label?: string;
  timeLabel?: string;
  is_break?: boolean;
  isBreak?: boolean;
  days?: Record<string, TeacherTimetableCell | null>;
}

export interface TeacherConsoleTimetableResponse {
  weekly_workload?: string;
  weeklyWorkload?: string;
  today_periods?: string;
  todayPeriods?: string;
  class_teacher_role?: string;
  classTeacherRole?: string;
  has_class_timetable?: boolean;
  hasClassTimetable?: boolean;
  periods?: TeacherTimetablePeriod[];
}

import { getUserName } from './apiService';

// Helper to format time strings (e.g. "09:00:00" -> "09:00 AM")
const formatTimeString = (timeStr?: string): string => {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const strHours = hours < 10 ? '0' + hours : '' + hours;
  return `${strHours}:${minutes} ${ampm}`;
};

export const getTeacherConsoleTimetable = async (
  academicYearId: number | string,
  mode: 'teacher' | 'class'
): Promise<TeacherConsoleTimetableResponse> => {
  // 1. Primary Teacher Console API Call (/api/v1/teacher/console/timetable?academicYearId=X&mode=Y)
  try {
    const response = await authenticatedFetch(
      `/api/v1/teacher/console/timetable?academicYearId=${academicYearId}&mode=${mode}`
    );
    if (response.ok) {
      const data = await response.json();
      const payload: TeacherConsoleTimetableResponse = data.data || data;
      if (payload && Array.isArray(payload.periods)) {
        return payload;
      }
    }
  } catch (err) {
    console.warn('Teacher console primary timetable call failed, falling back to database grid:', err);
  }

  // 2. Database Fallback via /api/v1/admin/timetable/grid
  try {
    let classList: any[] = [];
    try {
      const clsRes = await authenticatedFetch(`/api/v1/teacher/console/classes?academicYearId=${academicYearId}`);
      if (clsRes.ok) {
        const cJson = await clsRes.json();
        const raw = cJson.data || cJson;
        classList = Array.isArray(raw) ? raw : (raw.classes || raw.classDtos || []);
      }
    } catch (e) {
      console.warn('Error fetching teacher classes for timetable fallback:', e);
    }

    if (!Array.isArray(classList) || classList.length === 0) {
      try {
        const allClsRes = await authenticatedFetch(API_CONFIG.ENDPOINTS.CLASS.GET_ALL || '/api/v1/admin/class-name/all');
        if (allClsRes.ok) {
          const allJson = await allClsRes.json();
          const raw = allJson.data || allJson;
          classList = Array.isArray(raw) ? raw : (raw.classes || raw.classDtos || []);
        }
      } catch (e) {
        console.warn('Error fetching all admin classes for timetable fallback:', e);
      }
    }

    if (!Array.isArray(classList) || classList.length === 0) {
      return {
        weeklyWorkload: '0 Periods',
        todayPeriods: '0 Periods',
        classTeacherRole: 'Subject Teacher',
        hasClassTimetable: false,
        periods: []
      };
    }

    const dayMapKeys: Record<string, string> = {
      'MONDAY': 'Mon',
      'TUESDAY': 'Tue',
      'WEDNESDAY': 'Wed',
      'THURSDAY': 'Thu',
      'FRIDAY': 'Fri',
      'SATURDAY': 'Sat'
    };

    const dayShorts = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayDayName = new Date().toLocaleDateString('en-US', { weekday: 'short' });

    const periodMap = new Map<string, {
      period_id: number;
      period_name: string;
      time_label: string;
      is_break: boolean;
      sequence_order: number;
      days: Record<string, TeacherTimetableCell | null>;
    }>();

    let totalSlotsCount = 0;
    let todaySlotsCount = 0;
    const currentUserName = (getUserName() || '').toLowerCase().trim();

    for (const clsItem of classList) {
      const cId = clsItem.id || clsItem.class_id || clsItem.classId;
      const cName = clsItem.class_name || clsItem.name || clsItem.className || `Class ${cId}`;
      if (!cId) continue;

      try {
        const gridData = await getTimetableGrid(cId);
        const periods = gridData.periods || [];

        for (const p of periods) {
          const pKey = `${p.period_name || 'Period'}_${p.start_time || ''}_${p.end_time || ''}`;
          
          if (!periodMap.has(pKey)) {
            const startFmt = formatTimeString(p.start_time);
            const endFmt = formatTimeString(p.end_time);
            const timeLabel = startFmt && endFmt ? `${startFmt} - ${endFmt}` : (p.start_time || 'Scheduled Time');

            const daysInitial: Record<string, TeacherTimetableCell | null> = {};
            dayShorts.forEach(d => { daysInitial[d] = null; });

            periodMap.set(pKey, {
              period_id: p.period_id,
              period_name: p.period_name || `Period ${p.sequence_order}`,
              time_label: timeLabel,
              is_break: Boolean(p.is_break),
              sequence_order: p.sequence_order ?? 0,
              days: daysInitial
            });
          }

          const targetRow = periodMap.get(pKey)!;

          if (p.is_break) {
            dayShorts.forEach(d => {
              targetRow.days[d] = {
                is_break: true,
                label: p.period_name ? p.period_name.toUpperCase() : 'BREAK'
              };
            });
          } else if (p.days) {
            Object.entries(p.days).forEach(([fullDay, slot]) => {
              const shortDay = dayMapKeys[fullDay] || fullDay;
              if (!shortDay || !dayShorts.includes(shortDay)) return;
              if (!slot || !slot.subject_name) return;

              const slotTeacherName = slot.teacher_name || '';
              const matchesTeacher = mode === 'class' || !currentUserName || 
                slotTeacherName.toLowerCase().includes(currentUserName) ||
                currentUserName.includes(slotTeacherName.toLowerCase());

              if (mode === 'class' || matchesTeacher || classList.length === 1) {
                targetRow.days[shortDay] = {
                  class_name: cName,
                  className: cName,
                  subject_name: slot.subject_name,
                  subjectName: slot.subject_name,
                  teacher_name: slotTeacherName || 'Subject Teacher',
                  teacherName: slotTeacherName || 'Subject Teacher',
                  is_class_teacher_role: mode === 'class'
                };
                totalSlotsCount++;
                if (shortDay === todayDayName) {
                  todaySlotsCount++;
                }
              }
            });
          }
        }
      } catch (err) {
        console.warn(`Could not load timetable grid for class ${cId}:`, err);
      }
    }

    const sortedPeriods = Array.from(periodMap.values()).sort((a, b) => a.sequence_order - b.sequence_order);

    return {
      weeklyWorkload: `${totalSlotsCount} Periods`,
      todayPeriods: `${todaySlotsCount} Periods`,
      classTeacherRole: classList[0] ? (classList[0].name || classList[0].class_name || 'Class Teacher') : 'Subject Teacher',
      hasClassTimetable: true,
      periods: sortedPeriods
    };
  } catch (fallbackErr) {
    console.error('Error executing database timetable fallback:', fallbackErr);
    return {
      weeklyWorkload: '0 Periods',
      todayPeriods: '0 Periods',
      classTeacherRole: 'Subject Teacher',
      hasClassTimetable: false,
      periods: []
    };
  }
};

export const getParentTimetable = async (studentId?: number | string): Promise<any> => {
  const query = studentId ? `?studentId=${studentId}` : '';
  const response = await authenticatedFetch(`/api/v1/parent/timetable${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent timetable');
  }
  return data;
};

