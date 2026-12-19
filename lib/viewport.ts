import { useWindowDimensions } from 'react-native';

/** Side-by-side rows get cramped below a small phone width. */
export const COMPACT_WIDTH = 390;

/** Reading width for the app column. Wider windows center this instead of stretching. */
export const CONTENT_MAX_WIDTH = 520;

export function useViewport() {
  const { width, height } = useWindowDimensions();
  const contentWidth = Math.min(width, CONTENT_MAX_WIDTH);

  return {
    width,
    height,
    compact: width < COMPACT_WIDTH,
    wide: width > CONTENT_MAX_WIDTH,
    contentWidth,
  };
}
