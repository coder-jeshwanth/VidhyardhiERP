export const API_CONFIG = {
  BASE_URL: '',
  ENDPOINTS: {
    // Auth & User
    SEND_OTP: "/api/v1/send-otp",
    VERIFY_OTP: "/api/v1/verify-otp",
    GET_USER: "/api/v1/user",

    // Admin Profile & User Management
    GET_ADMIN: "/api/v1/admin",
    GET_ALL_ADMINS: "/api/v1/admin/all",
    CREATE_ADMIN: "/api/v1/admin/new",
    UPDATE_ADMIN: (id: number | string) => `/api/v1/admin/id/${id}`,
    DELETE_ADMIN: (id: number | string) => `/api/v1/admin/user/id/${id}`,

    // Academic Year Module (Admin Side)
    ACADEMIC_YEAR: {
      GET_ALL: "/api/v1/admin/academic-year/all",
      CREATE: "/api/v1/admin/academic-year/new",
      UPDATE: (id: number | string) => `/api/v1/admin/academic-year/id/${id}`,
    },

    // Academic Year Module Endpoints (Top-level Aliases)
    GET_ALL_ACADEMIC_YEARS: "/api/v1/admin/academic-year/all",
    CREATE_ACADEMIC_YEAR: "/api/v1/admin/academic-year/new",
    UPDATE_ACADEMIC_YEAR: (id: number | string) => `/api/v1/admin/academic-year/id/${id}`,

    // Academic Year Related Module Endpoints
    GET_CLASS_SUMMARY_BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/class-name/summary?academicYearId=${academicYearId}`,
    GET_TEACHERS_BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`,
    GET_TEACHER_ACADEMIC_YEARS: "/api/v1/teacher/console/academic-years",

    // Classes & Subjects Module (Admin Side)
    CLASS: {
      GET_ALL: "/api/v1/admin/class-name/all",
      CREATE: "/api/v1/admin/class-name/new",
      UPDATE: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
      DELETE: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
      SUMMARY: (academicYearId: number | string) => `/api/v1/admin/class-name/summary?academicYearId=${academicYearId}`,
      SUBJECTS: (classId: number | string) => `/api/v1/admin/class-name/${classId}/subjects`,
    },
    SUBJECT: {
      GET_ALL: "/api/v1/public/subject/all",
      CREATE: "/api/v1/public/subject/new",
      UPDATE: (id: number | string) => `/api/v1/public/subject/id/${id}`,
      DELETE: (id: number | string) => `/api/v1/public/subject/id/${id}`,
      BY_CLASS: (classId: number | string) => `/api/v1/public/subject/by-class/${classId}`,
    },
    CLASS_SECTION: {
      GET_ALL: "/api/v1/admin/class-section/all",
      CREATE: "/api/v1/admin/class-section/new",
      UPDATE: (id: number | string) => `/api/v1/admin/class-section/id/${id}`,
    },

    // Classes & Subjects Top-level Aliases
    GET_ALL_CLASSES: "/api/v1/admin/class-name/all",
    CREATE_CLASS: "/api/v1/admin/class-name/new",
    UPDATE_CLASS: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,
    DELETE_CLASS: (id: number | string) => `/api/v1/admin/class-name/id/${id}`,

    GET_ALL_SUBJECTS: "/api/v1/public/subject/all",
    CREATE_SUBJECT: "/api/v1/public/subject/new",
    UPDATE_SUBJECT: (id: number | string) => `/api/v1/public/subject/id/${id}`,
    DELETE_SUBJECT: (id: number | string) => `/api/v1/public/subject/id/${id}`,
    GET_SUBJECTS_BY_CLASS: (classId: number | string) => `/api/v1/public/subject/by-class/${classId}`,

    GET_TEACHER_CLASSES: (academicYearId?: number | string) => {
      const query = academicYearId && academicYearId !== 'All' ? `?academicYearId=${academicYearId}` : '';
      return `/api/v1/teacher/console/classes${query}`;
    },
    GET_TEACHER_CLASS_SUBJECTS: (classId: number | string) => `/api/v1/teacher/console/class/${classId}/subjects`,

    // Teacher Management Module (Admin Side)
    TEACHER: {
      GET_ALL: "/api/v1/admin/teacher/all",
      CREATE: "/api/v1/admin/teacher/new",
      UPDATE: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
      DELETE: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
      PROMOTE: "/api/v1/admin/teacher/promote",
      BY_ACADEMIC_YEAR: (academicYearId: number | string) => `/api/v1/admin/teacher/by-academic-year?academicYearId=${academicYearId}`,
      SUMMARY: "/api/v1/admin/teacher/summary",
    },

    // Teacher Management Top-level Aliases
    GET_ALL_TEACHERS: "/api/v1/admin/teacher/all",
    CREATE_TEACHER: "/api/v1/admin/teacher/new",
    UPDATE_TEACHER: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
    DELETE_TEACHER: (id: number | string) => `/api/v1/admin/teacher/id/${id}`,
    PROMOTE_TEACHERS: "/api/v1/admin/teacher/promote",
    GET_TEACHER_SUMMARY: "/api/v1/admin/teacher/summary",
  }
};



