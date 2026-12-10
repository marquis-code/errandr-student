import { GATEWAY_ENDPOINT_WITH_AUTH } from '../axios.config';

export const wrapped_api = {
  getMine: (year?: number) =>
    GATEWAY_ENDPOINT_WITH_AUTH.get('/wrapped/me', { params: year ? { year } : {} }),
};
