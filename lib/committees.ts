export const COMMITTEES = [
  'Fundraising',
  'Philanthropy',
  'Professional Development',
  'Marketing',
  'Recruitment',
] as const;

export type Committee = (typeof COMMITTEES)[number];

export function isCommittee(value: string): value is Committee {
  return (COMMITTEES as readonly string[]).includes(value);
}
