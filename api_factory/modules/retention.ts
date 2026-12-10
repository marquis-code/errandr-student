import { GATEWAY_ENDPOINT_WITH_AUTH } from '../axios.config';

export const retention_api = {
  getSummary: () => GATEWAY_ENDPOINT_WITH_AUTH.get('/retention/me'),
  getPreferences: () => GATEWAY_ENDPOINT_WITH_AUTH.get('/retention/me/preferences'),
  updatePreferences: (payload: any) =>
    GATEWAY_ENDPOINT_WITH_AUTH.patch('/retention/me/preferences', payload),
  submitNps: (score: number, comment?: string) =>
    GATEWAY_ENDPOINT_WITH_AUTH.post('/retention/feedback/nps', { score, comment }),
};
