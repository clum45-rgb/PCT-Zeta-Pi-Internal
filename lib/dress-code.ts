import type { DressCode } from '../types';

export function toDressCode(value: string | null): DressCode | null {
  if (value === 'Casual') {
    return 'Casual';
  }
  if (value === 'Bus. casual' || value === 'Business Casual') {
    return 'Business Casual';
  }
  if (value === 'Bus. formal' || value === 'Business Formal') {
    return 'Business Formal';
  }
  return null;
}

export function formatDressCode(value: string | null): string | null {
  return toDressCode(value);
}