import { useMemo, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  SafeAreaInsetsContext,
  SafeAreaProvider,
  useSafeAreaInsets,
  type EdgeInsets,
} from 'react-native-safe-area-context';

/** Widest current iPhone logical width. Wider windows are not a phone. */
const PHONE_MAX_WIDTH = 440;

/** Shortest notched iPhone logical height. Shorter phones have no camera cutout. */
const PHONE_MIN_HEIGHT = 700;

/** Space below the Dynamic Island so controls stay clear of the camera. */
const NOTCH_TOP = 59;

/** Space above the home indicator. */
const HOME_BOTTOM = 34;

function isNotchedPhone(width: number, height: number) {
  return width <= PHONE_MAX_WIDTH && height >= PHONE_MIN_HEIGHT && height > width;
}

function withCameraClearance(
  measured: EdgeInsets,
  width: number,
  height: number,
): EdgeInsets {
  if (!isNotchedPhone(width, height)) {
    return measured;
  }

  const top = measured.top > 0 ? measured.top : NOTCH_TOP;
  const bottom = measured.bottom > 0 ? measured.bottom : HOME_BOTTOM;

  if (top === measured.top && bottom === measured.bottom) {
    return measured;
  }

  return { ...measured, top, bottom };
}

function CameraClearance({ children }: { children: ReactNode }) {
  const measured = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const insets = useMemo(
    () => withCameraClearance(measured, width, height),
    [measured, width, height],
  );

  if (insets === measured) {
    return children;
  }

  return (
    <SafeAreaInsetsContext.Provider value={insets}>
      {children}
    </SafeAreaInsetsContext.Provider>
  );
}

export function PhoneSafeArea({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider style={styles.fill}>
      <CameraClearance>{children}</CameraClearance>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
