import { GATEWAY_ENDPOINT } from "../axios.config";

export const referrals_api = {
  /** Current public campaign / permanent referral rates. */
  getProgramme: () => GATEWAY_ENDPOINT.get("/referrals/programme"),
  validateCode: (code: string) => GATEWAY_ENDPOINT.get(`/referrals/validate-code/${encodeURIComponent(code)}`),
};
