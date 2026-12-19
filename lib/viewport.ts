import {
  createContext,
  createElement,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useWindowDimensions } from 'react-native';

/** Side-by-side rows get cramped below a small phone width. */
export const COMPACT_WIDTH = 390;

/** Reading width for the app column. Wider windows center this instead of stretching. */
export const CONTENT_MAX_WIDTH = 520;

/** Expanded column width used when the Events Calendar shows its agenda beside the grid. */
export const CALENDAR_MAX_WIDTH = 960;

/** Minimum window width to show the calendar and day agenda side by side. */
export const SPLIT_BREAKPOINT = 768;

type FrameWidthContextValue = {
  maxWidth: number;
  setMaxWidth: (width: number) => void;
};

const FrameWidthContext = createContext<FrameWidthContextValue>({
  maxWidth: CONTENT_MAX_WIDTH,
  setMaxWidth: () => {},
});

export function FrameWidthProvider({ children }: { children: ReactNode }) {
  const [maxWidth, setMaxWidth] = useState(CONTENT_MAX_WIDTH);
  const value = useMemo(() => ({ maxWidth, setMaxWidth }), [maxWidth]);
  return createElement(FrameWidthContext.Provider, { value }, children);
}

export function useFrameWidth() {
  return useContext(FrameWidthContext);
}

export function useViewport() {
  const { width, height } = useWindowDimensions();
  const { maxWidth } = useContext(FrameWidthContext);
  const contentWidth = Math.min(width, maxWidth);

  return {
    width,
    height,
    maxWidth,
    compact: width < COMPACT_WIDTH,
    wide: width > maxWidth,
    split: width >= SPLIT_BREAKPOINT,
    contentWidth,
  };
}
