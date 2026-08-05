import { authenticatedFetch } from './apiService';

export interface StudentAttendanceRecord {
  student_attendance_id?: number;
  student_id: number;
  roll_no?: string;
  student_name?: string;
  status: string | boolean;
  remarks?: string | null;
}

export interface AttendanceHistoryItem {
  id: number;
  date: string;
  school_class_id: number;
  school_class_name: string;
  class_section_id?: number | null;
  class_section_name?: string | null;
  time_period_id?: number | null;
  time_period_name?: string | null;
  class_section_subject_id?: number | null;
  subject_name?: string | null;
  recorded_by_id?: number | null;
  recorded_by_name?: string | null;
  recorded_at?: string;
  records: StudentAttendanceRecord[];
}

export interface ClassOverviewItem {
  class_id: number;
  class_name: string;
  total_students: number;
  present_count: number;
  absent_count: number;
  attendance_percentage: number;
  is_recorded?: boolean;
}

export interface AttendanceOverviewData {
  total_students: number;
  present_today: number;
  absent_today: number;
  attendance_percentage: number;
  classes: ClassOverviewItem[];
}

export interface CreateAttendancePayload {
  date: string;
  school_class_id: number;
  class_section_id?: number | null;
  time_period_id?: number | null;
  class_section_subject_id?: number | null;
  records: {
    student_id: number;
    status: boolean | string;
    remarks?: string;
  }[];
}

export interface UpdateAttendancePayload {
  records: {
    student_id: number;
    status: boolean | string;
    remarks?: string;
  }[];
}

export interface UpdateStudentStatusPayload {
  student_id: number;
  attendance_id: number;
  status: boolean | string;
  remarks?: string;
}

// Helper to attempt primary attendance endpoint first, falling back to teacher console path if primary fails
const fetchWithFallback = async (primaryUrl: string, fallbackUrl: string, options?: RequestInit) => {
  let response = await authenticatedFetch(primaryUrl, options);
  if (!response.ok) {
    try {
      const fallbackResponse = await authenticatedFetch(fallbackUrl, options);
      if (fallbackResponse.ok) {
        return fallbackResponse;
      }
    } catch {
      // Return initial response if fallback fails
    }
  }
  return response;
};

export const getAttendanceHistory = async (classId: number | string, date: string): Promise<AttendanceHistoryItem[]> => {
  const primaryUrl = `/api/v1/attendance/history?classId=${classId}&date=${date}`;
  const fallbackUrl = `/api/v1/teacher/console/attendance/history?classId=${classId}&date=${date}`;
  
  const response = await fetchWithFallback(primaryUrl, fallbackUrl);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch attendance history');
  }
  return data.data || (Array.isArray(data) ? data : []);
};

export const getAttendanceOverview = async (
  date: string,
  academicYearId?: number | string,
  classId?: number | string
): Promise<AttendanceOverviewData> => {
  const queryParams = new URLSearchParams();
  if (date) queryParams.append('date', date);
  if (academicYearId && academicYearId !== 'All') queryParams.append('academicYearId', String(academicYearId));
  if (classId && classId !== 'All') queryParams.append('classId', String(classId));

  const qs = queryParams.toString();
  const primaryUrl = `/api/v1/attendance/overview?${qs}`;
  const fallbackUrl = `/api/v1/teacher/console/attendance/overview?${qs}`;

  const response = await fetchWithFallback(primaryUrl, fallbackUrl);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch attendance overview');
  }
  return data.data || data;
};

export const getTimetableAttendanceOverview = async (
  academicYearId: number | string,
  classId: number | string,
  classSectionSubjectId: number | string,
  date: string
): Promise<any> => {
  const queryParams = new URLSearchParams({
    academicYearId: String(academicYearId),
    classId: String(classId),
    classSectionSubjectId: String(classSectionSubjectId),
    date: date
  });

  const qs = queryParams.toString();
  const primaryUrl = `/api/v1/attendance/timetable-overview?${qs}`;
  const fallbackUrl = `/api/v1/teacher/console/attendance/timetable-overview?${qs}`;

  const response = await fetchWithFallback(primaryUrl, fallbackUrl);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch timetable attendance overview');
  }
  return data.data || data;
};

export const createAttendance = async (payload: CreateAttendancePayload): Promise<any> => {
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  };
  const response = await fetchWithFallback('/api/v1/teacher/console/attendance/new', '/api/v1/attendance/new', options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to mark attendance');
  }
  return data.data || data;
};

export const updateAttendance = async (id: number | string, payload: UpdateAttendancePayload): Promise<any> => {
  const options = {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  };
  
  // Try header update endpoints first
  let response = await authenticatedFetch(`/api/v1/teacher/console/attendance/id/${id}`, options);
  if (!response.ok) {
    response = await authenticatedFetch(`/api/v1/attendance/id/${id}`, options);
  }

  // If header update fails or is un-implemented on backend, fallback to per-student status updates
  if (!response.ok) {
    try {
      const studentResults = await Promise.all(
        payload.records.map(rec =>
          updateStudentAttendanceStatus({
            student_id: rec.student_id,
            attendance_id: Number(id),
            status: rec.status,
            remarks: rec.remarks
          }).catch(() => null)
        )
      );
      if (studentResults.some(r => r !== null)) {
        return { message: 'Attendance updated via student records' };
      }
    } catch {
      // Fall through to error handling
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update attendance');
  }
  return data.data || data;
};

export const updateStudentAttendanceStatus = async (payload: UpdateStudentStatusPayload): Promise<any> => {
  const options = {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  };
  
  let response = await authenticatedFetch('/api/v1/teacher/console/attendance/student-status', options);
  if (!response.ok) {
    response = await authenticatedFetch('/api/v1/attendance/student-status', options);
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update student attendance status');
  }
  return data.data || data;
};
