import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import {
  fetchChapterQuarter,
  formatChapterQuarter,
  type ChapterQuarter,
} from './quarter';

const CACHE_KEY = 'quarter:current';

export function useChapterQuarter() {
  const [quarter, setQuarter] = useState<ChapterQuarter | null>(
    () => getCached<ChapterQuarter | null>(CACHE_KEY) ?? null
  );

  useEffect(() => {
    return subscribeCache(CACHE_KEY, () => {
      const next = getCached<ChapterQuarter | null>(CACHE_KEY);
      if (next !== undefined) {
        setQuarter(next);
      }
    });
  }, []);

  const reload = useCallback(async () => {
    const next = await dedupeFetch(CACHE_KEY, async () => {
      const fetched = await fetchChapterQuarter();
      setCached(CACHE_KEY, fetched);
      return fetched;
    });
    setQuarter(next);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const cached = getCached<ChapterQuarter | null>(CACHE_KEY);
      if (cached !== undefined) {
        setQuarter(cached);
        if (isCacheFresh(CACHE_KEY)) {
          return;
        }
      }

      let cancelled = false;

      async function load() {
        const next = await dedupeFetch(CACHE_KEY, async () => {
          const fetched = await fetchChapterQuarter();
          setCached(CACHE_KEY, fetched);
          return fetched;
        });
        if (!cancelled) {
          setQuarter(next);
        }
      }

      void load();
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
