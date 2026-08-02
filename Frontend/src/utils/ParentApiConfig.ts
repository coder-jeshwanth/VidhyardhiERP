export const PARENT_API_CONFIG = {
  // Academic Records & Assessments
  ACADEMIC_RECORDS: (studentId: number | string) =>
    `/api/v1/parent/academic-records?studentId=${studentId}`,
  ASSESSMENTS: (studentId: number | string) =>
    `/api/v1/parent/assessments?studentId=${studentId}`,

  // Assignments
  ASSIGNMENTS: {
    GET_LIST: (studentId: number | string, subjectId?: number | string) => {
      const subParam = subjectId ? `&subjectId=${subjectId}` : '';
      return `/api/v1/parent/assignments?studentId=${studentId}${subParam}`;
    },
    SUBMIT: "/api/v1/parent/assignments/submit",
    DOWNLOAD: (studentId: number | string, studentAssignmentId: number | string) =>
      `/api/v1/parent/assignments/download?studentId=${studentId}&studentAssignmentId=${studentAssignmentId}`,
  },

  // Timetable
  TIMETABLE: (studentId: number | string) =>
    `/api/v1/parent/timetable?studentId=${studentId}`,

  // Attendance
  ATTENDANCE: {
    OVERVIEW: (studentId: number | string) =>
      `/api/v1/parent/attendance/overview?studentId=${studentId}`,
    TIMETABLE_OVERVIEW: (studentId: number | string) =>
      `/api/v1/parent/attendance/timetable-overview?studentId=${studentId}`,
  },

  // Leave Requests & Support
  LEAVE_REQUEST: {
    GET_ALL: (studentId: number | string) =>
      `/api/v1/parent/leave-request?studentId=${studentId}`,
    CREATE: "/api/v1/parent/leave-request/new",
  },
  HELP_QUERIES: {
    GET_ALL: (studentId: number | string) =>
      `/api/v1/parent/help-queries?studentId=${studentId}`,
    CREATE: "/api/v1/parent/help-queries/new",
  },
};
