import { GATEWAY_ENDPOINT_WITH_AUTH } from '../axios.config';

export const feedback_api = {
  getStatus: () => GATEWAY_ENDPOINT_WITH_AUTH.get('/feedback/status'),
  submit: (payload: any) => GATEWAY_ENDPOINT_WITH_AUTH.post('/feedback', payload),
  snooze: (days = 3) => GATEWAY_ENDPOINT_WITH_AUTH.post('/feedback/snooze', { days }),
};
