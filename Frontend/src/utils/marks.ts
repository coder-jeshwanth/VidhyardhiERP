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
  class_section_subject_id?: number;
  obtained_marks: number;
  max_marks?: number;
  grade?: string;
}


export interface CreateMarkPayload {
  assessment_id: number;
  student_id: number;
  class_id: number;
  subject_id: number;
  class_section_subject_id?: number;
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

export interface AssessmentGradeDetail {
  id: number
  grade_name: string
  from_num: number
  to_num: number
  grade_description?: string
}

export interface FilterStudentsResult {
  students: MarkItem[]
  grades: AssessmentGradeDetail[]
}

export const fetchStudentsWithMarksFilter = async (
  academicYearId?: number | string,
  classId?: number | string,
  subjectId?: number | string,
  assessmentId?: number | string
): Promise<FilterStudentsResult> => {
  const queryParams = new URLSearchParams();
  if (academicYearId) queryParams.append('academicYearId', String(academicYearId));
  if (classId) queryParams.append('classId', String(classId));
  if (subjectId) queryParams.append('subjectId', String(subjectId));
  if (assessmentId) queryParams.append('assessmentId', String(assessmentId));

  const response = await authenticatedFetch(`/api/v1/admin/marks/fetch-students?${queryParams.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch student marks');
  }

  const payload = data.data || data;
  if (Array.isArray(payload)) {
    return { students: payload, grades: [] };
  }
  return {
    students: payload.students || [],
    grades: payload.grades || []
  };
};

export interface StudentReportSubjectItem {
  subject_id: number
  subject_name: string
  obtained_marks: number | null
  max_marks: number
  grade: string
}

export interface StudentReportAssessmentItem {
  assessment_id: number
  assessment_name: string
  total_obtained_marks: number
  total_max_marks: number
  subjects: StudentReportSubjectItem[]
}

export interface StudentReportCardData {
  student_id: number
  student_name: string
  roll_no: string
  class_name: string
  academic_year: string
  assessments: StudentReportAssessmentItem[]
}

export const fetchStudentReportCards = async (
  academicYearId?: number | string,
  classId?: number | string
): Promise<StudentReportCardData[]> => {
  const queryParams = new URLSearchParams();
  if (academicYearId) queryParams.append('academicYearId', String(academicYearId));
  if (classId) queryParams.append('classId', String(classId));

  const response = await authenticatedFetch(`/api/v1/admin/marks/student-reports?${queryParams.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch student report cards');
  }
  return data.data || data || [];
};

// Teacher Console Marks API Helpers
export interface TeacherConsoleStudentMarkRow {
  student_id: number;
  roll_no: string;
  student_name: string;
  obtained_marks: number | null;
  grade: string;
}

export interface TeacherConsoleMarksResponse {
  totalStudents: number;
  evaluatedStudents: string;
  averageScore: string;
  maxMarks: number;
  isEditable: boolean;
  students?: TeacherConsoleStudentMarkRow[];
  rows?: TeacherConsoleStudentMarkRow[];
  grades?: any[];
}

export interface TeacherConsoleSaveMarksRecordPayload {
  student_id: number;
  obtained_marks: number | null;
}

export interface TeacherConsoleSaveMarksPayload {
  assessment_id: number;
  class_id: number;
  subject_id: number;
  records: TeacherConsoleSaveMarksRecordPayload[];
}

export const getTeacherConsoleMarks = async (
  academicYearId: number | string,
  classId: number | string,
  subjectId: number | string,
  assessmentId: number | string
): Promise<TeacherConsoleMarksResponse> => {
  const queryParams = new URLSearchParams({
    academicYearId: String(academicYearId),
    classId: String(classId),
    subjectId: String(subjectId),
    assessmentId: String(assessmentId)
  });

  const response = await authenticatedFetch(`/api/v1/teacher/console/marks?${queryParams.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch teacher console marks');
  }
  return data.data || data;
};

export const saveTeacherConsoleMarks = async (payload: TeacherConsoleSaveMarksPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/teacher/console/marks/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to save marks');
  }
  return data;
};

