import { useWindowDimensions } from 'react-native';

/** Side-by-side rows get cramped below a small phone width. */
export const COMPACT_WIDTH = 390;

/** Phone-width threshold used by compact inline controls (e.g. role editing). */
export const CONTENT_MAX_WIDTH = 520;

/** Minimum window width to use desktop layout (left sidebar navigation). */
export const SPLIT_BREAKPOINT = 768;

/** Fixed width of the left navigation sidebar on desktop screens. */
export const SIDEBAR_WIDTH = 72;

export function useViewport() {
  const { width, height } = useWindowDimensions();
  const desktop = width >= SPLIT_BREAKPOINT;
  const contentWidth = desktop ? width - SIDEBAR_WIDTH : width;

  return {
    width,
    height,
    compact: width < COMPACT_WIDTH,
    split: contentWidth >= SPLIT_BREAKPOINT,
    contentWidth,
  };
}
