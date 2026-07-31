export const TEACHER_API_CONFIG = {
  // Academic Years
  GET_ACADEMIC_YEARS: "/api/v1/teacher/console/academic-years",

  // Classes & Subjects
  GET_CLASSES: (academicYearId?: number | string) => {
    const query = academicYearId && academicYearId !== 'All' && String(academicYearId) !== '' ? `?academicYearId=${academicYearId}` : '';
    return `/api/v1/teacher/console/classes${query}`;
  },
  GET_CLASS_SUBJECTS: (classId: number | string) => `/api/v1/teacher/console/class/${classId}/subjects`,

  // Assignments
  ASSIGNMENTS: {
    GET_LIST: (queryString?: string) => `/api/v1/teacher/console/assignments${queryString ? `?${queryString}` : ''}`,
    CREATE: "/api/v1/teacher/console/assignments/new",
    UPDATE: (id: number | string) => `/api/v1/teacher/console/assignments/id/${id}`,
    DELETE: (id: number | string) => `/api/v1/teacher/console/assignments/id/${id}`,
    TOGGLE_ACCEPTING: (id: number | string) => `/api/v1/teacher/console/assignments/id/${id}`,
  },
  BASE_ASSIGNMENTS_OVERVIEW: (queryString?: string) => `/api/v1/assignments/overview${queryString ? `?${queryString}` : ''}`,

  // Assessments
  ASSESSMENTS: {
    GET_LIST: (queryString?: string) => `/api/v1/teacher/console/assessments${queryString ? `?${queryString}` : ''}`,
    GET_TIMETABLE: (assessmentId: number | string, classId: number | string) => 
      `/api/v1/teacher/console/assessments/timetable?assessmentId=${assessmentId}&classId=${classId}`,
  },

  // Student Marks
  MARKS: {
    GET_MARKS: (academicYearId: number | string, classId: number | string, subjectId: number | string, assessmentId: number | string) =>
      `/api/v1/teacher/console/marks?academicYearId=${academicYearId}&classId=${classId}&subjectId=${subjectId}&assessmentId=${assessmentId}`,
    SAVE_MARKS: "/api/v1/teacher/console/marks/save",
  },

  // Timetable
  TIMETABLE: {
    GET_SCHEDULE: (academicYearId: number | string, mode: 'teacher' | 'class') =>
      `/api/v1/teacher/console/timetable?academicYearId=${academicYearId}&mode=${mode}`,
    GET_TIMETABLE_OVERVIEW: "/api/v1/teacher/console/attendance/timetable-overview",
  },

  // Attendance
  ATTENDANCE: {
    CREATE: "/api/v1/teacher/console/attendance/new",
    GET_STUDENTS: (classId: number | string, date: string, subjectId?: number | string) => {
      const subParam = subjectId ? `&subjectId=${subjectId}` : '';
      return `/api/v1/teacher/console/attendance/students?classId=${classId}&date=${date}${subParam}`;
    },
    GET_TIMETABLE_OVERVIEW: "/api/v1/teacher/console/attendance/timetable-overview",
  }
};
