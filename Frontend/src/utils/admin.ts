import { authenticatedFetch, setUserName } from './apiService';
import { API_CONFIG } from './apiConfig';
import { ADMIN_API_CONFIG } from './adminConfig';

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
  const response = await authenticatedFetch(API_CONFIG.ENDPOINTS.CREATE_ADMIN || '/api/v1/admin/new', {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.UPDATE_ADMIN === 'function'
    ? API_CONFIG.ENDPOINTS.UPDATE_ADMIN(id)
    : `/api/v1/admin/id/${id}`;
  const response = await authenticatedFetch(endpoint, {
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
  const endpoint = typeof API_CONFIG.ENDPOINTS.DELETE_ADMIN === 'function'
    ? API_CONFIG.ENDPOINTS.DELETE_ADMIN(id)
    : `/api/v1/admin/user/id/${id}`;
  const response = await authenticatedFetch(endpoint, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete admin');
  }
  return data;
};

export const getAdminDashboardData = async (academicYearId?: number | string): Promise<any> => {
  const query = academicYearId ? `?academicYearId=${academicYearId}` : '';
  const response = await authenticatedFetch(`/api/v1/admin/dashboard${query}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch admin dashboard data');
  }
  return data;
};

export const getAllAdminFeedback = async (): Promise<any> => {
  const endpoint = ADMIN_API_CONFIG.FEEDBACK?.GET_ALL || ADMIN_API_CONFIG.GET_ALL_FEEDBACK || '/api/v1/admin/feedback';
  const response = await authenticatedFetch(endpoint);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch feedback list');
  }
  return data;
};

export const acknowledgeAdminFeedback = async (id: number | string, payload: any): Promise<any> => {
  const endpoint = typeof ADMIN_API_CONFIG.FEEDBACK?.ACKNOWLEDGE === 'function'
    ? ADMIN_API_CONFIG.FEEDBACK.ACKNOWLEDGE(id)
    : typeof ADMIN_API_CONFIG.ACKNOWLEDGE_FEEDBACK === 'function'
      ? ADMIN_API_CONFIG.ACKNOWLEDGE_FEEDBACK(id)
      : `/api/v1/admin/feedback/${id}/acknowledge`;
  const response = await authenticatedFetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to acknowledge feedback');
  }
  return data;
};

export const getAllAdminComplaints = async (): Promise<any> => {
  const endpoint = ADMIN_API_CONFIG.COMPLAINTS?.GET_ALL || ADMIN_API_CONFIG.GET_ALL_COMPLAINTS || '/api/v1/admin/complaints';
  const response = await authenticatedFetch(endpoint);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch complaints list');
  }
  return data;
};

export const updateAdminComplaintStatus = async (id: number | string, payload: any): Promise<any> => {
  const endpoint = typeof ADMIN_API_CONFIG.COMPLAINTS?.UPDATE_STATUS === 'function'
    ? ADMIN_API_CONFIG.COMPLAINTS.UPDATE_STATUS(id)
    : typeof ADMIN_API_CONFIG.UPDATE_COMPLAINT_STATUS === 'function'
      ? ADMIN_API_CONFIG.UPDATE_COMPLAINT_STATUS(id)
      : `/api/v1/admin/complaints/${id}`;
  const response = await authenticatedFetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update complaint status');
  }
  return data;
};





