import { ADMIN_API_CONFIG } from './adminConfig';
import { TEACHER_API_CONFIG } from './teacherApiConfig';

export { ADMIN_API_CONFIG } from './adminConfig';
export { TEACHER_API_CONFIG } from './teacherApiConfig';

export const API_CONFIG = {
  BASE_URL: '',
  ENDPOINTS: {
    ...ADMIN_API_CONFIG,
    // Teacher Console Endpoint Aliases for backward compatibility
    GET_TEACHER_ACADEMIC_YEARS: TEACHER_API_CONFIG.GET_ACADEMIC_YEARS,
    GET_TEACHER_CLASSES: TEACHER_API_CONFIG.GET_CLASSES,
    GET_TEACHER_CLASS_SUBJECTS: TEACHER_API_CONFIG.GET_CLASS_SUBJECTS,
  },
  TEACHER: TEACHER_API_CONFIG,
  ADMIN: ADMIN_API_CONFIG,
};
