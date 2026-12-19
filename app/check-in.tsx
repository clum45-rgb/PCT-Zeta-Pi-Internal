import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../lib/auth-context';
import { goBack } from '../lib/go-back';
import {
  buildCheckInPayload,
  parseCheckInPayload,
  submitCheckIn,
} from '../lib/check-in';
import { colors, radii, spacing, type } from '../lib/theme';
import { useViewport } from '../lib/viewport';

export default function QrCheckIn() {
  const { session, ready } = useAuth();
  const { eventId: eventIdParam } = useLocalSearchParams<{
    eventId?: string | string[];
  }>();
  const eventId = Array.isArray(eventIdParam) ? eventIdParam[0] : eventIdParam;
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<string | null>(null);
  const handled = useRef(false);
  const insets = useSafeAreaInsets();
  const { contentWidth, height } = useViewport();
  const contentHeight = height - insets.top - insets.bottom - 20;
  const qrSize = Math.min(
    contentWidth - spacing.screen * 2 - spacing.card * 2,
    Math.round(contentHeight * 0.42)
  );
  const payload = useMemo(
    () => (eventId ? buildCheckInPayload(eventId) : null),
    [eventId]
  );

  async function handleBarcode({ data }: { data: string }) {
    if (handled.current || !session) {
      return;
    }
    handled.current = true;

    const scanned = parseCheckInPayload(data);
    if (!scanned) {
      setStatus("This isn't a check-in code.");
      return;
    }

    const error = await submitCheckIn(session.user.id, scanned, eventId);
    setStatus(error ?? "You're checked in.");
  }

  function scanAgain() {
    handled.current = false;
    setStatus(null);
  }

  if (!ready || !session) {
    return null;
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View style={styles.titleRow}>
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={() =>
            goBack({ pathname: '/events', params: { tab: 'events' } })
          }
          style={styles.titleSide}
        >
          <Feather color={colors.textOnPurple} name="chevron-left" size={22} />
        </Pressable>
        <Text style={styles.title}>QR check-in</Text>
        <View style={styles.titleSide} />
      </View>
      {payload ? (
        <View style={styles.codeCard}>
          <QRCode
            backgroundColor={colors.surfaceCard}
            color={colors.purplePrimary}
            quietZone={8}
            size={qrSize}
            value={payload}
          />
        </View>
      ) : (
        <Text style={styles.muted}>
          Open check-in from an event to show its code.
        </Text>
      )}
      <View style={styles.cameraSlot}>
        {permission && !permission.granted ? (
          <View style={styles.permission}>
            <Ionicons
              color={colors.goldAccent}
              name="qr-code-outline"
              size={28}
            />
            <Text style={styles.muted}>
              Camera access is required to scan a check-in code.
            </Text>
            <Text onPress={requestPermission} style={styles.link}>
              Grant camera permission
            </Text>
          </View>
        ) : null}
        {permission?.granted ? (
          <CameraView
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={status ? undefined : handleBarcode}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
      </View>
      {status ? (
        <View style={styles.footer}>
          <Text style={styles.status}>{status}</Text>
          <Text onPress={scanAgain} style={styles.link}>
            Scan again
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.purpleDark,
    flex: 1,
    overflow: 'hidden',
    paddingHorizontal: spacing.screen,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    marginBottom: 12,
  },
  titleSide: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  title: {
    color: colors.textOnPurple,
    ...type.screenTitle,
    flex: 1,
    textAlign: 'center',
  },
  codeCard: {
    flexShrink: 0,
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    padding: spacing.card,
  },
  muted: {
    color: 'rgba(255,255,255,0.72)',
    ...type.body,
    textAlign: 'center',
  },
  cameraSlot: {
    borderRadius: radii.card,
    flex: 1,
    marginTop: 12,
    minHeight: 0,
    overflow: 'hidden',
  },
  permission: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  footer: {
    alignItems: 'center',
    flexShrink: 0,
    paddingTop: 12,
  },
  link: {
    color: colors.goldAccent,
    fontWeight: '500',
    marginTop: 4,
  },
  status: {
    color: colors.goldAccent,
    ...type.body,
    textAlign: 'center',
  },
});
