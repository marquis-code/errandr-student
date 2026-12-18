import { GATEWAY_ENDPOINT, GATEWAY_ENDPOINT_WITH_AUTH } from '../axios.config';

export const auth_api = {
  register: (payload: any) => {
    return GATEWAY_ENDPOINT.post('/auth/register', payload);
  },

  login: (payload: any) => {
    return GATEWAY_ENDPOINT.post('/auth/login', payload);
  },

  firebaseLogin: (payload: { idToken: string; isSignUp?: boolean; role?: string; institution?: string; school?: string; referredBy?: string }) => {
    return GATEWAY_ENDPOINT.post('/auth/firebase', payload);
  },

  guestCheckout: (payload: { firstName: string; lastName: string; email: string; phone: string }) => {
    return GATEWAY_ENDPOINT.post('/auth/guest', payload);
  },

  verifyOtp: (payload: { email: string; otp: string }) => {
    return GATEWAY_ENDPOINT.post('/auth/verify-otp', payload);
  },

  resendOtp: (email: string) => {
    return GATEWAY_ENDPOINT.post('/auth/send-otp', { email });
  },

  getProfile: () => {
    return GATEWAY_ENDPOINT_WITH_AUTH.get('/auth/profile');
  },

  forgotPassword: (email: string) => {
    return GATEWAY_ENDPOINT.post('/auth/forgot-password', { email });
  },

  resetPassword: (payload: any) => {
    return GATEWAY_ENDPOINT.post('/auth/reset-password', payload);
  },

  verifyResetOtp: (payload: { email: string; otp: string }) => {
    return GATEWAY_ENDPOINT.post('/auth/verify-reset-otp', payload);
  },

  changePassword: (payload: any) => {
    return GATEWAY_ENDPOINT_WITH_AUTH.post('/auth/change-password', payload);
  },

  refreshToken: (refreshToken: string) => {
    return GATEWAY_ENDPOINT.post('/auth/refresh', { refreshToken });
  },
};
