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

export const getTeacherStudentsOverview = async (academicYearId?: number | string): Promise<any> => {
  const query = academicYearId && academicYearId !== 'All' ? `?academicYearId=${academicYearId}` : '';
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/overview${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher students overview');
  }
  return data.data || data;
};

export const getTeacherClassRoster = async (classId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/class/${classId}/roster`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch class roster');
  }
  return data.data || data;
};

export const getTeacherStudentDetails = async (studentId: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/teacher/console/students/${studentId}/details`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch student details');
  }
  return data.data || data;
};

export interface ParentAcademicRecord {
  student_id: number;
  class_id: number;
  class_name: string;
  academic_year_id: number;
  academic_year: string;
}

export interface ParentSubjectMark {
  name: string;
  marks: number;
  total: number;
  grade: string;
  percentage: number;
}

export interface ParentAssessmentItem {
  id: string;
  name: string;
  type: string;
  date: string;
  isRecent: boolean;
  totalMarks: number;
  totalObtained: number;
  percentage: number;
  subjects: ParentSubjectMark[];
  recent?: boolean;
}

export const getParentAcademicRecords = async (studentId: number | string): Promise<ParentAcademicRecord[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/academic-records?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch academic records');
  }
  return data.data || data;
};

export const getParentAssessments = async (studentId: number | string): Promise<ParentAssessmentItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/assessments?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent assessments');
  }
  return data.data || data;
};

// ── Parent Dashboard API Interfaces & Helper ──────────────────────────
export interface ParentDashboardKPI {
  overall_attendance: string;
  overall_attendance_sub_label: string;
  overall_attendance_percentage: number;
  assessment_performance: string;
  assessment_performance_sub_label: string;
  assessment_performance_percentage: number;
  assignments_progress: string;
  assignments_progress_sub_label: string;
  assignments_progress_percentage: number;
}

export interface ParentDashboardTimelineItem {
  period: string;
  time: string;
  subject: string;
  teacher: string;
  status: string;
  is_top: boolean;
}

export interface ParentDashboardExamItem {
  title: string;
  days_left: number;
  start_date: string;
  total_subjects: number;
  status: string;
}

export interface ParentDashboardAssignmentItem {
  subject: string;
  due_date: string;
  status: string;
}

export interface ParentDashboardTeacherItem {
  role: string;
  name: string;
  email: string;
  phone: string;
  is_class_teacher: boolean;
}

export interface ParentDashboardStudentInfo {
  student_id: number;
  student_name: string;
  class_name: string;
  section_name?: string;
  roll_number: string;
  admission_number?: string;
}

export interface ParentDashboardData {
  student_info?: ParentDashboardStudentInfo;
  kpi: ParentDashboardKPI;
  timeline_schedule: ParentDashboardTimelineItem[];
  upcoming_exams: ParentDashboardExamItem[];
  assignment_analytics: ParentDashboardAssignmentItem[];
  teacher_roster: ParentDashboardTeacherItem[];
}

export const getParentDashboard = async (studentId: number | string): Promise<ParentDashboardData> => {
  const response = await authenticatedFetch(`/api/v1/parent/dashboard?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent dashboard data');
  }
  return data.data || data;
};

// ── Parent Attendance API Interfaces & Helpers ───────────────────────

export interface ParentAttendanceDayRecord {
  period_name: string;
  timing: string;
  subject_name: string;
  status: string;
  remarks: string | null;
  teacher_name?: string;
}

export interface ParentAttendanceDayData {
  date: string;
  class_name: string;
  total_count: number;
  present_count: number;
  absent_count: number;
  records: ParentAttendanceDayRecord[];
}

export interface ParentAttendanceWeekData {
  start_date: string;
  end_date: string;
  days: Record<string, ParentAttendanceDayRecord[]>;
}

export interface ParentAttendanceMonthSubject {
  subject_name: string;
  overall_percentage?: number;
  percentage?: number;
  total_lectures: number;
  present_count: number;
  absent_count: number;
}

export interface ParentAttendanceMonthData {
  month_name: string;
  overall_percentage: number;
  total_lectures: number;
  present_count: number;
  absent_count: number;
  subjects: ParentAttendanceMonthSubject[];
}

export interface ParentAttendanceSubjectWiseData {
  class_name: string;
  academic_year: string;
  subjects: ParentAttendanceMonthSubject[];
}

export const getParentAttendanceDay = async (studentId: number | string, date: string): Promise<ParentAttendanceDayData> => {
  const response = await authenticatedFetch(`/api/v1/parent/attendance/day?studentId=${studentId}&date=${date}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent day attendance');
  }
  return data.data || data;
};

export const getParentAttendanceWeek = async (studentId: number | string, startDate: string, endDate: string): Promise<ParentAttendanceWeekData> => {
  const response = await authenticatedFetch(`/api/v1/parent/attendance/week?studentId=${studentId}&startDate=${startDate}&endDate=${endDate}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent week attendance');
  }
  return data.data || data;
};

export const getParentAttendanceMonth = async (studentId: number | string, month: string, year: string): Promise<ParentAttendanceMonthData> => {
  const response = await authenticatedFetch(`/api/v1/parent/attendance/month?studentId=${studentId}&month=${month}&year=${year}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent month attendance');
  }
  return data.data || data;
};

export const getParentAttendanceSubjectWise = async (studentId: number | string): Promise<ParentAttendanceSubjectWiseData> => {
  const response = await authenticatedFetch(`/api/v1/parent/attendance/subject-wise?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent subject-wise attendance');
  }
  return data.data || data;
};

// ── Parent Assessment API Interfaces & Helpers ──────────────────────────

export interface ParentSubjectItem {
  id: number;
  is_active: boolean;
  subject_id: number;
  subject_name: string;
}

export interface ParentAssessmentScheduleGrade {
  grade_name: string;
  grade_range: string;
}

export interface ParentAssessmentScheduleSubject {
  subject_name: string;
  exam_date: string;
  day: string;
  duration: string;
  time_slot: string;
  teacher_name: string;
  max_marks: number;
  room_no?: string;
}

export interface ParentAssessmentScheduleItem {
  assessment_id: number;
  assessment_name: string;
  status: 'Completed' | 'Ongoing' | 'Scheduled';
  start_date: string;
  end_date: string;
  max_marks: number;
  subjects: ParentAssessmentScheduleSubject[];
  grades: ParentAssessmentScheduleGrade[];
}

export interface ParentTimetableSlot {
  slot_id: number;
  class_section_subject_id: number;
  subject_id: number;
  subject_name: string;
  teacher_id: number;
  teacher_name: string;
}

export interface ParentTimetablePeriod {
  period_id: number;
  period_name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
  sequence_order: number;
  days: Record<string, ParentTimetableSlot>;
}

export interface ParentTimetableData {
  class_id: number;
  class_name: string;
  section_id: number | null;
  section_name: string | null;
  periods: ParentTimetablePeriod[];
}

export const getParentSubjects = async (studentId: number | string): Promise<ParentSubjectItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/subjects?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent subjects');
  }
  return data.data || data;
};

export const getParentAssessmentsList = async (studentId: number | string): Promise<ParentAssessmentItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/assessments?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent assessments');
  }
  return data.data || data;
};

export const getParentAssessmentsSchedule = async (studentId: number | string): Promise<ParentAssessmentScheduleItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/assessments/schedule?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent assessment schedule');
  }
  return data.data || data;
};

export const getParentTimetable = async (studentId: number | string): Promise<ParentTimetableData> => {
  const response = await authenticatedFetch(`/api/v1/parent/timetable?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent timetable');
  }
  return data.data || data;
};

// Parent Complaints API
export interface ParentComplaintItem {
  id: string;
  ticketNo: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  parentName?: string;
  studentName?: string;
  studentClass?: string;
  assignedTo?: string;
  response?: string;
  adminResponse?: string;
  attachmentName?: string;
  image1Url?: string;
  image2Url?: string;
}

export interface CreateComplaintPayload {
  category: string;
  subject: string;
  description: string;
  studentId: number | string;
  image1?: File | string;
  image2?: File | string;
}

export const getParentComplaints = async (studentId: number | string): Promise<ParentComplaintItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/complaints?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent complaints');
  }
  return data.data || data;
};

export const createParentComplaint = async (payload: CreateComplaintPayload): Promise<ParentComplaintItem> => {
  const formData = new FormData();
  formData.append('category', payload.category);
  formData.append('subject', payload.subject);
  formData.append('description', payload.description);
  formData.append('studentId', String(payload.studentId));
  
  if (payload.image1 instanceof File) {
    formData.append('image1', payload.image1);
  }
  if (payload.image2 instanceof File) {
    formData.append('image2', payload.image2);
  }

  const response = await authenticatedFetch('/api/v1/parent/complaints', {
    method: 'POST',
    // Do NOT set Content-Type header so browser sets multipart/form-data boundary automatically
    body: formData
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to raise complaint');
  }
  return data.data || data;
};

// Parent Feedback API
export interface ParentFeedbackItem {
  id: string;
  feedbackNo: string;
  category: string;
  subject: string;
  message: string;
  rating: number;
  status: string;
  submittedAt: string;
  parentName?: string;
  studentName?: string;
  studentClass?: string;
  targetRecipient?: string;
  teacherName?: string;
  teacherSubject?: string;
  subjectHandling?: string;
  acknowledgement?: string;
  adminAcknowledgement?: string;
}

export interface CreateFeedbackPayload {
  category: string;
  subject: string;
  message: string;
  rating: number;
  student_id: number | string;
  target_recipient?: string;
}

export const getParentFeedback = async (studentId: number | string): Promise<ParentFeedbackItem[]> => {
  const response = await authenticatedFetch(`/api/v1/parent/feedback?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch parent feedback');
  }
  return data.data || data;
};

export const createParentFeedback = async (payload: CreateFeedbackPayload): Promise<ParentFeedbackItem> => {
  const response = await authenticatedFetch('/api/v1/parent/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to submit feedback');
  }
  return data.data || data;
};






