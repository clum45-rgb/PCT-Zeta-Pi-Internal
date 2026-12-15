import type { CheckInPayload } from '../types';

const CHECK_IN_TTL_MS = 2 * 60 * 60 * 1000;

export function buildCheckInPayload(eventId: string, now = Date.now()): string {
  const payload: CheckInPayload = {
    eventId,
    expiresAt: now + CHECK_IN_TTL_MS,
  };
  return JSON.stringify(payload);
}
