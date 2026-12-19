import { supabase } from './supabase';

export type DisciplineKind = 'warning' | 'strike';

export type DisciplineRecord = {
  id: string;
  kind: DisciplineKind;
  reason: string | null;
  created_at: string;
};

export const MAX_DISCIPLINE_REASON_LENGTH = 500;
const COLUMNS = 'id, kind, reason, created_at';

export async function fetchPledgeDisciplineCounts(
  pledgeId: string
): Promise<Record<DisciplineKind, number | null>> {
  const [strike, warning] = await Promise.all([
    countDiscipline('strike'),
    countDiscipline('warning'),
  ]);
  return { strike, warning };

  async function countDiscipline(kind: DisciplineKind) {
    const { count, error } = await supabase
      .from('pledge_discipline')
      .select('id', { count: 'exact', head: true })
      .eq('pledge_id', pledgeId)
      .eq('kind', kind);

    return error ? null : count;
  }
}

export async function fetchPledgeDiscipline(pledgeId: string): Promise<{
  data: DisciplineRecord[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('pledge_discipline')
    .select(COLUMNS)
    .eq('pledge_id', pledgeId)
    .order('created_at', { ascending: false });

  return {
    data: (data ?? []) as DisciplineRecord[],
    error: error?.message ?? null,
  };
}

export async function issuePledgeDiscipline(
  pledgeId: string,
  kind: DisciplineKind,
  reason: string
): Promise<{ data: DisciplineRecord | null; error: string | null }> {
  const { data, error } = await supabase
    .from('pledge_discipline')
    .insert({ pledge_id: pledgeId, kind, reason: reason.trim() || null })
    .select(COLUMNS)
    .single();

  return {
    data: data as DisciplineRecord | null,
    error: error?.message ?? null,
  };
}

export async function removePledgeDiscipline(
  recordId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from('pledge_discipline')
    .delete()
    .eq('id', recordId)
    .select('id')
    .maybeSingle();

  if (error) {
    return error.message;
  }
  if (!data) {
    return 'Only a Pledge Ed can remove this record.';
  }
  return null;
}
