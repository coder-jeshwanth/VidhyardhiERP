import { authenticatedFetch } from './apiService';
import { getAllAcademicYears } from './academicYear';
import { getAllClasses } from './classesAndSubjects';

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
  status: 'Upcoming' | 'Active' | 'Completed' | string;
  classesList?: string[];
  timetableSlots?: TeacherTimetableSlot[];
}

export interface TeacherConsoleAssessmentListResponse {
  totalScheduled: number;
  upcomingExams: number;
  completedAssessments: number;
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

  // Fetch Academic Years Map
  const ayMap: { [id: string]: string } = {};
  try {
    const ayRes = await getAllAcademicYears();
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

  // Fetch Classes Map
  const classMap: { [id: string]: string } = {};
  try {
    const clsRes = await getAllClasses();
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
  const teacherUrl = `/api/v1/teacher/console/assessments${queryString ? `?${queryString}` : ''}`;

  // Try Teacher Console API first
  try {
    const response = await authenticatedFetch(teacherUrl);
    if (response.ok) {
      const json = await response.json();
      const payload = json.data || json;
      const rawRows = payload.assessments || payload.rows || [];

      if (Array.isArray(rawRows) && rawRows.length > 0) {
        const mapped: TeacherAssessmentRow[] = rawRows.map((a: any) => ({
          id: Number(a.id || a.assessment_id),
          title: a.assessment_title || a.assessmentTitle || a.title || a.assessment_name || a.name || 'Assessment Exam',
          academicYear: a.academic_year_name || a.academicYearName || a.academicYear || '2025 - 2026',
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
          filtered = filtered.filter(r => String(r.academicYearId) === String(academicYearId));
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

  // Fallback to /api/v1/admin/assessment (scoped to the active academic year)
  try {
    const adminAssessments = await getAllAssessments(academicYearId);
    if (Array.isArray(adminAssessments)) {
      const today = new Date().toISOString().split('T')[0];
      const rows: TeacherAssessmentRow[] = [];

      adminAssessments.forEach((a: any) => {
        const assAyId = String(a.academic_year_id || a.academicYearId || a.academic_year || '');

        if (academicYearId && academicYearId !== 'All' && String(academicYearId) !== '' && assAyId && assAyId !== String(academicYearId)) {
          return;
        }

        if (classId && classId !== 'All' && String(classId) !== '') {
          const hasClass = Array.isArray(a.classes) && a.classes.some((c: any) => 
            String(c.class_id || c.classId || c.id) === String(classId)
          );
          if (!hasClass) return;
        }

        if (subjectId && subjectId !== 'All' && String(subjectId) !== '') {
          const hasSubject = Array.isArray(a.classes) && a.classes.some((c: any) => 
            Array.isArray(c.subjects) && c.subjects.some((sub: any) => 
              String(sub.subject_id || sub.subjectId || sub.id) === String(subjectId) ||
              String(sub.class_section_subject_id || sub.classSectionSubjectId) === String(subjectId)
            )
          );
          if (!hasSubject) return;
        }

        const assId = Number(a.assessment_id || a.assessmentId || a.id);
        const title = a.assessment_name || a.assessmentName || a.name || a.title || 'Assessment Exam';
        const ayName = ayMap[assAyId] || (assAyId ? `AY ${assAyId}` : 'Academic Year');
        const startDate = a.start_date || a.startDate || today;
        const endDate = a.end_date || a.endDate || today;

        let status = 'Active';
        if (endDate < today) {
          status = 'Completed';
        } else if (startDate > today) {
          status = 'Upcoming';
        }

        const classesList: string[] = [];
        const timetableSlots: TeacherTimetableSlot[] = [];

        if (Array.isArray(a.classes)) {
          a.classes.forEach((c: any) => {
            const cId = String(c.class_id || c.classId || c.id);
            const clsName = classMap[cId] || `Class ${cId}`;
            classesList.push(clsName);

            if (Array.isArray(c.subjects)) {
              c.subjects.forEach((sub: any) => {
                const examDate = sub.from_date || sub.fromDate || startDate;
                timetableSlots.push({
                  subject: sub.subject_name || sub.subjectName || `Subject ${sub.subject_id || sub.id}`,
                  date: examDate,
                  day: getDayOfWeek(examDate),
                  timeSlot: '09:00 AM - 12:00 PM',
                  maxMarks: Number(a.max_marks || a.maxMarks || 100),
                  roomNo: 'Main Exam Hall'
                });
              });
            }
          });
        }

        const firstSub = timetableSlots[0]?.subject || 'All Subjects';
        const firstCls = classesList[0] || 'All Classes';

        rows.push({
          id: assId,
          title,
          academicYear: ayName,
          academicYearId: Number(assAyId || 7),
          className: firstCls,
          subjectName: firstSub,
          scheduleDate: startDate === endDate ? startDate : `${startDate} to ${endDate}`,
          startDate,
          endDate,
          maxMarks: Number(a.max_marks || a.maxMarks || 100),
          status,
          classesList: classesList.length > 0 ? classesList : ['All Classes'],
          timetableSlots: timetableSlots.length > 0 ? timetableSlots : [
            {
              subject: firstSub,
              date: startDate,
              day: getDayOfWeek(startDate),
              timeSlot: '09:00 AM - 12:00 PM',
              maxMarks: Number(a.max_marks || a.maxMarks || 100),
              roomNo: 'Main Exam Hall'
            }
          ]
        });
      });

      return {
        totalScheduled: rows.length,
        upcomingExams: rows.filter(r => r.status === 'Upcoming' || r.status === 'Active').length,
        completedAssessments: rows.filter(r => r.status === 'Completed').length,
        assessments: rows,
        rows
      };
    }
  } catch (adminErr) {
    console.error('Error fetching admin assessments database:', adminErr);
  }

  return {
    totalScheduled: 0,
    upcomingExams: 0,
    completedAssessments: 0,
    assessments: [],
    rows: []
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
    `/api/v1/teacher/console/assessments/timetable?assessmentId=${assessmentId}&classId=${classId}`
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
    `/api/v1/teacher/console/marks?academicYearId=${academicYearId}&classId=${classId}&subjectId=${subjectId}&assessmentId=${assessmentId}`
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
  const response = await authenticatedFetch('/api/v1/teacher/console/marks/save', {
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
