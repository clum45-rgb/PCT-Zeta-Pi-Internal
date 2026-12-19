import { invalidateCache } from './cache';
import { supabase } from './supabase';

export type QuarterCode = 'AU' | 'WI' | 'SP';

export type ChapterQuarter = {
  code: QuarterCode;
  year: number;
};

const QUARTER_CODES: QuarterCode[] = ['AU', 'WI', 'SP'];

export function isQuarterCode(value: string): value is QuarterCode {
  return QUARTER_CODES.includes(value as QuarterCode);
}

export function formatChapterQuarter(quarter: ChapterQuarter): string {
  return `${quarter.code}${String(quarter.year).slice(-2)}`;
}

export async function fetchChapterQuarter(): Promise<ChapterQuarter | null> {
  const { data, error } = await supabase
    .from('chapter_quarter')
    .select('code, year')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data || !isQuarterCode(data.code)) {
    return null;
  }

  return { code: data.code, year: data.year };
}

export async function resetChapterQuarter(
  code: QuarterCode,
  year: number
): Promise<string | null> {
  const { error } = await supabase.rpc('reset_chapter_quarter', {
    next_code: code,
    next_year: year,
  });

  if (!error) {
    invalidateCache('quarter:');
    invalidateCache('events:');
    invalidateCache('event:');
    invalidateCache('tasks:');
    invalidateCache('task:');
    invalidateCache('attendance:');
  }
  return error?.message ?? null;
}
