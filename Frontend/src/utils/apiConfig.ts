const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === '13.203.202.127' && window.location.port !== '8081') {
      return 'http://13.203.202.127:8081';
    }
  }
  return '';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  ENDPOINTS: {
    SEND_OTP: "/api/v1/send-otp",
    VERIFY_OTP: "/api/v1/verify-otp",
    GET_USER: "/api/v1/user",
    GET_ADMIN: "/api/v1/admin",
    GET_ALL_ADMINS: "/api/v1/admin/all",
  }
};
