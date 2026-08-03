import { API_CONFIG } from './apiConfig';

export interface SendOtpResponse {
  message: string;
  status_code: number;
  statusCode?: number;
}

export interface VerifyOtpResponse {
  message: string;
  role: string;
  status_code: number;
  statusCode?: number;
  token: string;
  first_name?: string;
  firstName?: string;
  last_name?: string;
  lastName?: string;
}

// Storage keys
const TOKEN_KEY = 'auth_token';
const ROLE_KEY = 'user_role';
const NAME_KEY = 'user_name';

export const setAuthToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setUserRole = (role: string): void => {
  localStorage.setItem(ROLE_KEY, role);
};

export const getUserRole = (): string | null => {
  return localStorage.getItem(ROLE_KEY);
};

export const setUserName = (name: string): void => {
  localStorage.setItem(NAME_KEY, name);
};

export const getUserName = (): string | null => {
  return localStorage.getItem(NAME_KEY);
};

export const clearAuth = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(NAME_KEY);
};

export const logoutApi = async (): Promise<void> => {
  try {
    await authenticatedFetch('/api/v1/logout', {
      method: 'POST'
    });
  } catch (e) {
    console.warn('Backend logout failed:', e);
  } finally {
    clearAuth();
  }
};

export const sendOtp = async (identifier: string): Promise<SendOtpResponse> => {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SEND_OTP}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ identifier }),
  });

  const contentType = response.headers.get('content-type');
  let data: any = {};
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { message: text || `Server error (${response.status})` };
  }

  if (!response.ok || (data.status_code && data.status_code >= 400) || (data.statusCode && data.statusCode >= 400)) {
    throw new Error(typeof data.message === 'string' ? data.message : 'Failed to send OTP');
  }

  return data;
};

export const verifyOtp = async (identifier: string, otp: string | number): Promise<VerifyOtpResponse> => {
  const numericOtp = typeof otp === 'string' ? parseInt(otp.trim(), 10) : otp;

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.VERIFY_OTP}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      identifier,
      otp: isNaN(numericOtp) ? otp : numericOtp,
    }),
  });

  const contentType = response.headers.get('content-type');
  let data: any = {};
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { message: text || `Server error (${response.status})` };
  }

  if (!response.ok || (data.status_code && data.status_code >= 400) || (data.statusCode && data.statusCode >= 400)) {
    throw new Error(typeof data.message === 'string' ? data.message : 'Failed to verify OTP');
  }

  if (data.token) {
    setAuthToken(data.token);
  }
  if (data.role) {
    setUserRole(data.role);
  }

  const firstName = data.firstName || data.first_name || '';
  const lastName = data.lastName || data.last_name || '';
  const fullName = `${firstName} ${lastName}`.trim();
  if (fullName) {
    setUserName(fullName);
  }

  if (data.students && Array.isArray(data.students) && data.students.length > 0) {
    localStorage.setItem('parent_students', JSON.stringify(data.students));

    const mappedChildren = data.students.map((s: any) => {
      const stId = String(s.student_id || s.studentId || s.id || '');
      const stName = s.name || s.student_name || s.studentName || `Student ${stId}`;
      const clsName = s.class_name || s.className || 'School Class';
      const stdNum = clsName ? String(clsName).replace(/[^0-9]/g, '') || '1' : '1';

      return {
        id: stId,
        name: stName,
        admission: `STD-${stId}`,
        class: clsName,
        section: '',
        standard: stdNum
      };
    });

    localStorage.setItem('childrenProfiles', JSON.stringify(mappedChildren));
    localStorage.setItem('activeStudent', JSON.stringify(mappedChildren[0]));
    localStorage.setItem('selectedStandard', mappedChildren[0].standard);
  }

  return data;
};

export const authenticatedFetch = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
  const token = getAuthToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_CONFIG.BASE_URL}${endpoint}`;

  return fetch(url, {
    ...options,
    headers,
  });
};

// Export modularized API endpoints
export * from './academicYear';
export * from './classesAndSubjects';
export * from './teacher';
export * from './admin';

