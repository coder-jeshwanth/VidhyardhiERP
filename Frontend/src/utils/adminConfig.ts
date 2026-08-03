export const ADMIN_API_CONFIG = {
  // Auth & User
  SEND_OTP: "/api/v1/send-otp",
  VERIFY_OTP: "/api/v1/verify-otp",
  GET_USER: "/api/v1/user",

  // Admin User Management
  GET_ADMIN: "/api/v1/admin",
  GET_ALL_ADMINS: "/api/v1/admin/all",
  CREATE_ADMIN: "/api/v1/admin/new",
  UPDATE_ADMIN: (id: number | string) => `/api/v1/admin/id/${id}`,
  DELETE_ADMIN: (id: number | string) => `/api/v1/admin/user/id/${id}`,

  // Academic Year Module
  ACADEMIC_YEAR: {
    GET_ALL: "/api/v1/admin/academic-year/all",
    CREATE: "/api/v1/admin/academic-year/new",
    UPDATE: (id: number | string) => `/api/v1/admin/academic-year/id/${id}`,
  },
  GET_ALL_ACADEMIC_YEARS: "/api/v1/admin/academic-year/all",
  CREATE_ACADEMIC_YEAR: "/api/v1/admin/academic-year/new",
  UPDATE_ACADEMIC_YEAR: (id: number | string) => `/api/v1/admin/academic-year/id/${id}`,
  GET_CLASS_SUMMARY_BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/class-name/summary?academicYearId=${academicYearId}`,
  GET_TEACHERS_BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`,

  // Classes & Subjects Module
  CLASS: {
    GET_ALL: "/api/v1/admin/class-name/all",
    CREATE: "/api/v1/admin/class-name/new",
    UPDATE: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
    DELETE: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
    SUMMARY: (academicYearId: number | string) => `/api/v1/admin/class-name/summary?academicYearId=${academicYearId}`,
    SUBJECTS: (classId: number | string) => `/api/v1/admin/class-name/${classId}/subjects`,
  },
  GET_ALL_CLASSES: "/api/v1/admin/class-name/all",
  CREATE_CLASS: "/api/v1/admin/class-name/new",
  UPDATE_CLASS: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
  DELETE_CLASS: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,

  SUBJECT: {
    GET_ALL: "/api/v1/public/subject/all",
    CREATE: "/api/v1/public/subject/new",
    UPDATE: (id: number | string) => `/api/v1/public/subject/id/${id}`,
    DELETE: (id: number | string) => `/api/v1/public/subject/id/${id}`,
    BY_CLASS: (classId: number | string) => `/api/v1/public/subject/by-class/${classId}`,
  },
  GET_ALL_SUBJECTS: "/api/v1/public/subject/all",
  CREATE_SUBJECT: "/api/v1/public/subject/new",
  UPDATE_SUBJECT: (id: number | string) => `/api/v1/public/subject/id/${id}`,
  DELETE_SUBJECT: (id: number | string) => `/api/v1/public/subject/id/${id}`,
  GET_SUBJECTS_BY_CLASS: (classId: number | string) => `/api/v1/public/subject/by-class/${classId}`,

  CLASS_SECTION: {
    GET_ALL: "/api/v1/admin/class-section/all",
    CREATE: "/api/v1/admin/class-section/new",
    UPDATE: (id: number | string) => `/api/v1/admin/class-section/id/${id}`,
  },

  // Teacher Management Module
  TEACHER: {
    GET_ALL: "/api/v1/admin/teacher/all",
    CREATE: "/api/v1/admin/teacher/new",
    UPDATE: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
    DELETE: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
    PROMOTE: "/api/v1/admin/teacher/promote",
    BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`,
    SUMMARY: "/api/v1/admin/teacher/summary",
  },
  GET_ALL_TEACHERS: "/api/v1/admin/teacher/all",
  CREATE_TEACHER: "/api/v1/admin/teacher/new",
  UPDATE_TEACHER: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
  DELETE_TEACHER: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
  PROMOTE_TEACHERS: "/api/v1/admin/teacher/promote",
  GET_TEACHER_SUMMARY: "/api/v1/admin/teacher/summary",

  // Admin Assessment Module
  ASSESSMENT: {
    CREATE: "/api/v1/admin/assessment/new",
    GET_ALL: "/api/v1/admin/assessment",
    UPDATE: (id: number | string) => `/api/v1/admin/assessment/id/${id}`,
  },

  // Admin Timetable Module
  TIMETABLE: {
    GRID: (classId: number | string) => `/api/v1/admin/timetable/grid?classId=${classId}`,
    CREATE_PERIOD: "/api/v1/admin/timetable/period/new",
    UPDATE_PERIOD: (id: number | string) => `/api/v1/admin/timetable/period/id/${id}`,
    DELETE_PERIOD: (id: number | string) => `/api/v1/admin/timetable/period/id/${id}`,
    ASSIGN_SLOT: "/api/v1/admin/timetable/slot/assign",
    DELETE_SLOT: (id: number | string) => `/api/v1/admin/timetable/slot/id/${id}`,
  },

  // Admin Assignment Module
  ASSIGNMENT: {
    OVERVIEW: (queryString?: string) => `/api/v1/admin/assignments/overview${queryString ? `?${queryString}` : ''}`,
    CREATE: "/api/v1/admin/assignments/new",
    UPDATE: (id: number | string) => `/api/v1/admin/assignments/id/${id}`,
    DELETE: (id: number | string) => `/api/v1/admin/assignments/id/${id}`,
  },

  // Admin Attendance Module
  ATTENDANCE: {
    OVERVIEW: (queryString?: string) => `/api/v1/attendance/overview${queryString ? `?${queryString}` : ''}`,
    HISTORY: (classId: number | string, date: string) => `/api/v1/attendance/history?classId=${classId}&date=${date}`,
    CREATE: "/api/v1/attendance/new",
    UPDATE: (id: number | string) => `/api/v1/attendance/id/${id}`,
    UPDATE_STATUS: "/api/v1/attendance/student-status",
    TIMETABLE_OVERVIEW: (queryString?: string) => `/api/v1/attendance/timetable-overview${queryString ? `?${queryString}` : ''}`,
  },

  // Admin Feedback Module
  FEEDBACK: {
    GET_ALL: "/api/v1/admin/feedback",
    ACKNOWLEDGE: (id: number | string) => `/api/v1/admin/feedback/${id}/acknowledge`,
  },
  GET_ALL_FEEDBACK: "/api/v1/admin/feedback",
  ACKNOWLEDGE_FEEDBACK: (id: number | string) => `/api/v1/admin/feedback/${id}/acknowledge`,

  // Admin Complaints Module
  COMPLAINTS: {
    GET_ALL: "/api/v1/admin/complaints",
    UPDATE_STATUS: (id: number | string) => `/api/v1/admin/complaints/${id}`,
  },
  GET_ALL_COMPLAINTS: "/api/v1/admin/complaints",
  UPDATE_COMPLAINT_STATUS: (id: number | string) => `/api/v1/admin/complaints/${id}`,
};
