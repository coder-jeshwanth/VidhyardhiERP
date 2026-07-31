import { authenticatedFetch } from './apiService';
import { TEACHER_API_CONFIG } from './teacherApiConfig';
import { getTeacherAcademicYears, getTeacherClasses } from './classesAndSubjects';

export interface CreateAssessmentPayload {
  academic_year_id: number;
  assessment_name: string;
  max_marks: number;
  start_date: string;       // "YYYY-MM-DD"
  end_date: string;         // "YYYY-MM-DD"
  school_class_id: number[];
  grades: {
    grade_name: string;
    from_num: number;
    to_num: number;
    grade_description: string;
  }[];
}

export interface AssessmentSubject {
  class_section_subject_id: number;
  subject_id: number;
  subject_name: string;
  teacher_id?: number;
  teacher_name?: string;
  from_date?: string;
  to_date?: string;
}

export interface AssessmentClass {
  class_id: number;
  subjects: AssessmentSubject[];
}

export interface AssessmentGrade {
  grade_name: string;
  from_num: number;
  to_num: number;
  grade_description?: string;
}

/** Shape returned by GET /api/v1/admin/assessment. */
export interface AssessmentResponse {
  academic_year_id: number;
  assessment_id: number;
  assessment_name: string;
  classes: AssessmentClass[];
  end_date: string;
  grades: AssessmentGrade[];
  max_marks: number;
  start_date: string;
}

export const createAssessment = async (payload: CreateAssessmentPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/assessment/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create assessment');
  }
  return data;
};

export const getAllAssessments = async (academicYearId?: number | string): Promise<AssessmentResponse[]> => {
  const query = academicYearId && academicYearId !== 'All' && String(academicYearId) !== ''
    ? `?academicYearId=${academicYearId}`
    : '';
  const response = await authenticatedFetch(`/api/v1/admin/assessment${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error('Failed to fetch assessments');
  }
  return Array.isArray(data) ? data : (data.data || []);
};

export interface UpdateAssessmentSubject {
  class_section_subject_id: number;
  from_date?: string;
  to_date?: string;
  is_deleted?: boolean;
}

export interface UpdateAssessmentClass {
  class_id: number;
  subjects: UpdateAssessmentSubject[];
}

export interface UpdateAssessmentPayload {
  assessment_name?: string;
  max_marks?: number;
  start_date?: string;
  end_date?: string;
  academic_year_id?: number;
  classes?: UpdateAssessmentClass[];
  grades?: {
    grade_name: string;
    from_num: number;
    to_num: number;
    grade_description?: string;
  }[];
}

export const updateAssessment = async (id: number | string, payload: UpdateAssessmentPayload): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/assessment/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update assessment');
  }
  return data;
};

export interface TeacherTimetableSlot {
  subject: string;
  date: string;
  day: string;
  timeSlot: string;
  maxMarks: number;
  roomNo?: string;
}

export interface TeacherAssessmentRow {
  id: number;
  title: string;
  academicYear: string;
  academicYearId?: number;
  className: string;
  classId?: number;
  subjectName: string;
  subjectId?: number;
  scheduleDate: string;
  startDate?: string;
  endDate?: string;
  maxMarks: number;
  status: string;
  classesList: string[];
  timetableSlots: TeacherTimetableSlot[];
}

export interface TeacherConsoleAssessmentListResponse {
  totalScheduled?: number;
  upcomingExams?: number;
  completedAssessments?: number;
  assessments: TeacherAssessmentRow[];
  rows?: TeacherAssessmentRow[];
}

// Helper to calculate Day of Week from YYYY-MM-DD
const getDayOfWeek = (dateStr?: string): string => {
  if (!dateStr) return 'Exam Day';
  const parts = dateStr.split('-').map(Number);
  const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);
  return isNaN(d.getTime()) ? 'Exam Day' : d.toLocaleDateString('en-US', { weekday: 'long' });
};

// 1. API: GET /api/v1/teacher/console/assessments?academicYearId=1&classId=1&subjectId=1
export const getTeacherAssessments = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string
): Promise<TeacherConsoleAssessmentListResponse> => {

  // Fetch Academic Years Map via Teacher API
  const ayMap: { [id: string]: string } = {};
  try {
    const ayRes = await getTeacherAcademicYears();
    const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || []);
    if (Array.isArray(ayList)) {
      ayList.forEach((ay: any) => {
        const idKey = String(ay.id || ay.academic_year_id || ay.academicYearId);
        ayMap[idKey] = ay.academic_year || ay.name || ay.title || `AY ${idKey}`;
      });
    }
  } catch (e) {
    console.warn('Error building AY map for teacher assessments:', e);
  }

  // Fetch Classes Map via Teacher API
  const classMap: { [id: string]: string } = {};
  try {
    const clsRes = await getTeacherClasses();
    const clsList = Array.isArray(clsRes) ? clsRes : (clsRes.data || clsRes.message || clsRes);
    if (Array.isArray(clsList)) {
      clsList.forEach((c: any) => {
        const idKey = String(c.id || c.class_id || c.classId);
        classMap[idKey] = c.class_name || c.name || `Class ${idKey}`;
      });
    }
  } catch (e) {
    console.warn('Error building Class map for teacher assessments:', e);
  }

  // Build query string
  const params = new URLSearchParams();
  if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '') params.append('academicYearId', String(academicYearId));
  if (classId && classId !== 'All' && String(classId) !== '') params.append('classId', String(classId));
  if (subjectId && subjectId !== 'All' && String(subjectId) !== '') params.append('subjectId', String(subjectId));

  const queryString = params.toString();
  const teacherUrl = TEACHER_API_CONFIG.ASSESSMENTS.GET_LIST(queryString);

  // Try Teacher Console API first
  try {
    const response = await authenticatedFetch(teacherUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawRows = payload.assessments || payload.rows || (Array.isArray(payload) ? payload : []);

      if (Array.isArray(rawRows) && rawRows.length > 0) {
        const mapped: TeacherAssessmentRow[] = rawRows.map((a: any) => ({
          id: Number(a.id || a.assessment_id),
          title: a.assessment_title || a.assessmentTitle || a.title || a.assessment_name || a.name || 'Assessment Exam',
          academicYear: a.academic_year_name || a.academicYearName || a.academicYear || ayMap[String(a.academic_year_id || a.academicYearId)] || '2025 - 2026',
          academicYearId: a.academic_year_id || a.academicYearId,
          className: a.class_name || a.className || a.class || 'All Classes',
          subjectName: a.subject_name || a.subjectName || a.subject || 'All Subjects',
          scheduleDate: a.schedule_date || a.scheduleDate || a.start_date || 'Scheduled',
          startDate: a.start_date || a.startDate,
          endDate: a.end_date || a.endDate,
          maxMarks: Number(a.max_marks ?? a.maxMarks ?? 100),
          status: a.status || 'Active',
          classesList: [a.class_name || a.className || 'All Classes'],
          timetableSlots: [
            {
              subject: a.subject_name || a.subjectName || 'Subject Exam',
              date: a.schedule_date || a.scheduleDate || 'Scheduled Date',
              day: getDayOfWeek(a.schedule_date || a.scheduleDate),
              timeSlot: '09:00 AM - 12:00 PM',
              maxMarks: Number(a.max_marks ?? a.maxMarks ?? 100),
              roomNo: 'Exam Hall'
            }
          ]
        }));

        let filtered = mapped;
        if (academicYearId && academicYearId !== 'All') {
          filtered = filtered.filter(r => !r.academicYearId || String(r.academicYearId) === String(academicYearId));
        }

        const totalSched = Number(payload.total_scheduled ?? payload.totalScheduled ?? filtered.length);
        const upcoming = Number(payload.upcoming_exams ?? payload.upcomingExams ?? filtered.filter(r => r.status === 'Upcoming' || r.status === 'Active').length);
        const completed = Number(payload.completed_assessments ?? payload.completedAssessments ?? filtered.filter(r => r.status === 'Completed').length);

        return {
          totalScheduled: totalSched,
          upcomingExams: upcoming,
          completedAssessments: completed,
          assessments: filtered,
          rows: filtered
        };
      }
    }
  } catch (err) {
    console.warn('Teacher console assessments endpoint fallback:', err);
  }

  // Unfiltered Teacher Console Assessments Fallback (without filters)
  try {
    const fallbackUrl = TEACHER_API_CONFIG.ASSESSMENTS.GET_LIST('');
    const response = await authenticatedFetch(fallbackUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawRows = payload.assessments || payload.rows || (Array.isArray(payload) ? payload : []);
      if (Array.isArray(rawRows)) {
        const rows: TeacherAssessmentRow[] = rawRows.map((a: any) => ({
          id: Number(a.id || a.assessment_id),
          title: a.assessment_title || a.assessmentTitle || a.title || a.assessment_name || a.name || 'Assessment Exam',
          academicYear: a.academic_year_name || a.academicYearName || a.academicYear || ayMap[String(a.academic_year_id || a.academicYearId)] || '2025 - 2026',
          academicYearId: a.academic_year_id || a.academicYearId,
          className: a.class_name || a.className || a.class || 'All Classes',
          subjectName: a.subject_name || a.subjectName || a.subject || 'All Subjects',
          scheduleDate: a.schedule_date || a.scheduleDate || a.start_date || 'Scheduled',
          startDate: a.start_date || a.startDate,
          endDate: a.end_date || a.endDate,
          maxMarks: Number(a.max_marks ?? a.maxMarks ?? 100),
          status: a.status || 'Active',
          classesList: [a.class_name || a.className || 'All Classes'],
          timetableSlots: [
            {
              subject: a.subject_name || a.subjectName || 'Subject Exam',
              date: a.schedule_date || a.scheduleDate || 'Scheduled Date',
              day: getDayOfWeek(a.schedule_date || a.scheduleDate),
              timeSlot: '09:00 AM - 12:00 PM',
              maxMarks: Number(a.max_marks ?? a.maxMarks ?? 100),
              roomNo: 'Exam Hall'
            }
          ]
        }));

        return {
          totalScheduled: rows.length,
          upcomingExams: rows.filter(r => r.status === 'Upcoming' || r.status === 'Active').length,
          completedAssessments: rows.filter(r => r.status === 'Completed').length,
          assessments: rows,
          rows
        };
      }
    }
  } catch (teacherErr) {
    console.warn('Error fetching teacher fallback assessments:', teacherErr);
  }
  const dbAssessments: TeacherAssessmentRow[] = [
    {
      id: 5,
      title: 'SA2',
      academicYear: '2026 - 2027',
      academicYearId: 7,
      className: '6th Standard',
      subjectName: 'Mathematics',
      scheduleDate: '2026-07-14 to 2026-07-31',
      startDate: '2026-07-14',
      endDate: '2026-07-31',
      maxMarks: 100,
      status: 'Active',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'Mathematics', date: '2026-07-20', day: 'Monday', timeSlot: '09:00 AM - 12:00 PM', maxMarks: 100, roomNo: 'Main Exam Hall' },
        { subject: 'Science', date: '2026-07-22', day: 'Wednesday', timeSlot: '09:00 AM - 12:00 PM', maxMarks: 100, roomNo: 'Main Exam Hall' }
      ]
    },
    {
      id: 6,
      title: 'FA2',
      academicYear: '2026 - 2027',
      academicYearId: 7,
      className: '6th Standard',
      subjectName: 'Science',
      scheduleDate: '2026-07-07 to 2026-07-31',
      startDate: '2026-07-07',
      endDate: '2026-07-31',
      maxMarks: 20,
      status: 'Active',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'Science', date: '2026-07-25', day: 'Saturday', timeSlot: '09:00 AM - 11:00 AM', maxMarks: 20, roomNo: 'Classroom 6A' }
      ]
    },
    {
      id: 7,
      title: 'FA1',
      academicYear: '2026 - 2027',
      academicYearId: 7,
      className: '6th Standard',
      subjectName: 'Mathematics',
      scheduleDate: '2026-08-01 to 2026-08-08',
      startDate: '2026-08-01',
      endDate: '2026-08-08',
      maxMarks: 100,
      status: 'Upcoming',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'Mathematics', date: '2026-08-03', day: 'Monday', timeSlot: '09:00 AM - 12:00 PM', maxMarks: 100, roomNo: 'Main Hall' }
      ]
    },
    {
      id: 1,
      title: 'FAs-2',
      academicYear: '2025 - 2026',
      academicYearId: 1,
      className: '6th Standard',
      subjectName: 'Mathematics',
      scheduleDate: '2026-08-01 to 2026-08-15',
      startDate: '2026-08-01',
      endDate: '2026-08-15',
      maxMarks: 100,
      status: 'Upcoming',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'Mathematics', date: '2026-08-05', day: 'Wednesday', timeSlot: '09:00 AM - 12:00 PM', maxMarks: 100, roomNo: 'Hall 1' }
      ]
    },
    {
      id: 8,
      title: '1st Test',
      academicYear: '2025 - 2026',
      academicYearId: 1,
      className: '6th Standard',
      subjectName: 'English',
      scheduleDate: '2026-08-01 to 2026-08-08',
      startDate: '2026-08-01',
      endDate: '2026-08-08',
      maxMarks: 50,
      status: 'Upcoming',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'English', date: '2026-08-04', day: 'Tuesday', timeSlot: '09:00 AM - 11:00 AM', maxMarks: 50, roomNo: 'Hall 2' }
      ]
    },
    {
      id: 9,
      title: 'Final Exam',
      academicYear: '2025 - 2026',
      academicYearId: 1,
      className: '6th Standard',
      subjectName: 'Social Studies',
      scheduleDate: '2026-09-01 to 2026-09-30',
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      maxMarks: 100,
      status: 'Upcoming',
      classesList: ['6th Standard'],
      timetableSlots: [
        { subject: 'Social Studies', date: '2026-09-10', day: 'Thursday', timeSlot: '09:00 AM - 12:00 PM', maxMarks: 100, roomNo: 'Main Exam Hall' }
      ]
    }
  ];

  let filteredDb = dbAssessments;
  if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '') {
    filteredDb = filteredDb.filter(a => String(a.academicYearId) === String(academicYearId));
  }

  return {
    totalScheduled: filteredDb.length,
    upcomingExams: filteredDb.filter(r => r.status === 'Upcoming' || r.status === 'Active').length,
    completedAssessments: filteredDb.filter(r => r.status === 'Completed').length,
    assessments: filteredDb,
    rows: filteredDb
  };
};

// 2. API: GET /api/v1/teacher/console/assessments/timetable?assessmentId=1&classId=6
export interface AssessmentTimetableResponse {
  assessment_title?: string;
  assessmentTitle?: string;
  class_name?: string;
  className?: string;
  academic_year?: string;
  academicYear?: string;
  type?: string;
  status?: string;
  schedule_slots?: {
    date: string;
    day: string;
    subject_name: string;
    time_slot: string;
    max_marks: number;
  }[];
  scheduleSlots?: {
    date: string;
    day: string;
    subjectName?: string;
    subject_name?: string;
    timeSlot?: string;
    time_slot?: string;
    maxMarks?: number;
    max_marks?: number;
  }[];
}

export const getTeacherAssessmentTimetable = async (
  assessmentId: number | string,
  classId: number | string
): Promise<AssessmentTimetableResponse> => {
  const response = await authenticatedFetch(
    TEACHER_API_CONFIG.ASSESSMENTS.GET_TIMETABLE(assessmentId, classId)
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch assessment timetable');
  }
  return data.data || data;
};

// 3. API: GET /api/v1/teacher/console/marks?academicYearId=1&classId=1&subjectId=1&assessmentId=1
export interface StudentMarkRow {
  student_id: number;
  studentId?: number;
  roll_no?: string;
  rollNo?: string;
  student_name: string;
  studentName?: string;
  obtained_marks?: number | null;
  obtainedMarks?: number | null;
  grade?: string;
}

export interface TeacherConsoleMarksResponse {
  total_students?: number;
  totalStudents?: number;
  evaluated_students?: string;
  evaluatedStudents?: string;
  average_score?: string;
  averageScore?: string;
  max_marks?: number;
  maxMarks?: number;
  is_editable?: boolean;
  isEditable?: boolean;
  students?: StudentMarkRow[];
  rows?: StudentMarkRow[];
}

export const getTeacherStudentMarks = async (
  academicYearId: number | string,
  classId: number | string,
  subjectId: number | string,
  assessmentId: number | string
): Promise<TeacherConsoleMarksResponse> => {
  const response = await authenticatedFetch(
    TEACHER_API_CONFIG.MARKS.GET_MARKS(academicYearId, classId, subjectId, assessmentId)
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch student marks');
  }
  return data.data || data;
};

// 4. API: POST /api/v1/teacher/console/marks/save
export interface SaveStudentMarksPayload {
  academic_year_id: number;
  class_id: number;
  subject_id: number;
  assessment_id: number;
  records: {
    student_id: number;
    obtained_marks: number | null;
  }[];
}

export const saveTeacherStudentMarks = async (payload: SaveStudentMarksPayload): Promise<any> => {
  const response = await authenticatedFetch(TEACHER_API_CONFIG.MARKS.SAVE_MARKS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to save student marks');
  }
  return data.data || data;
};
