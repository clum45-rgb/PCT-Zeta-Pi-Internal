import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  fetchChapterQuarter,
  formatChapterQuarter,
  type ChapterQuarter,
} from './quarter';

export function useChapterQuarter() {
  const [quarter, setQuarter] = useState<ChapterQuarter | null>(null);

  const reload = useCallback(async () => {
    setQuarter(await fetchChapterQuarter());
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        const next = await fetchChapterQuarter();
        if (!cancelled) {
          setQuarter(next);
        }
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  return {
    quarter,
    label: quarter ? formatChapterQuarter(quarter) : null,
    reload,
  };
}
