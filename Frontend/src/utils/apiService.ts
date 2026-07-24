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

  return data;
};

export const authenticatedFetch = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_CONFIG.BASE_URL}${endpoint}`;

  return fetch(url, {
    ...options,
    headers,
  });
};

export const getUserDetails = async (): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.GET_USER);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch user details');
  }

  const firstName = data.firstName || data.first_name || '';
  const lastName = data.lastName || data.last_name || '';
  const fullName = `${firstName} ${lastName}`.trim();
  if (fullName) {
    setUserName(fullName);
  }

  return data;
};

export const getAdminProfile = async (): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.GET_ADMIN || '/api/v1/admin');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch admin profile');
  }

  const profile = data.data || data.message || data;
  if (profile) {
    const firstName = profile.first_name || profile.firstName || '';
    const lastName = profile.last_name || profile.lastName || '';
    const fullName = `${firstName} ${lastName}`.trim();
    if (fullName) {
      setUserName(fullName);
    }
  }

  return data;
};

export const getAllAdmins = async (): Promise<any> => {
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.GET_ALL_ADMINS || '/api/v1/admin/all');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch all admins');
  }
  return data;
};

export const createAdmin = async (payload: any): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create admin');
  }
  return data;
};

export const updateAdmin = async (id: number | string, payload: any): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/id/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update admin');
  }
  return data;
};

export const deleteAdmin = async (id: number | string): Promise<any> => {
  const response = await authenticatedFetch(`/api/v1/admin/user/id/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete admin');
  }
  return data;
};
