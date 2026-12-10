import { GATEWAY_ENDPOINT, GATEWAY_ENDPOINT_WITH_AUTH } from '../axios.config';

export const wrapped_api = {
  getMine: (year?: number) =>
    GATEWAY_ENDPOINT_WITH_AUTH.get('/wrapped/me', { params: year ? { year } : {} }),
  createShare: () => GATEWAY_ENDPOINT_WITH_AUTH.post('/wrapped/share'),
  getPublic: (token: string) => GATEWAY_ENDPOINT.get(`/wrapped/public/${token}`),
};
