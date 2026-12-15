import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../lib/auth-context';
import { buildCheckInPayload } from '../lib/check-in';
import { colors, radii, spacing, type } from '../lib/theme';

export default function QrCheckIn() {
  const { session, ready } = useAuth();
  const { eventId: eventIdParam } = useLocalSearchParams<{
    eventId?: string | string[];
  }>();
  const eventId = Array.isArray(eventIdParam) ? eventIdParam[0] : eventIdParam;
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<string | null>(null);
  const payload = useMemo(
    () => (eventId ? buildCheckInPayload(eventId) : null),
    [eventId]
  );

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>QR check-in</Text>
      {payload ? (
        <View style={styles.codeCard}>
          <QRCode
            backgroundColor={colors.surfaceCard}
            color={colors.purplePrimary}
            quietZone={8}
            size={200}
            value={payload}
          />
        </View>
      ) : (
        <Text style={styles.muted}>
          Open check-in from an event to show its code.
        </Text>
      )}
      {!permission ? <View style={styles.camera} /> : null}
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
          onBarcodeScanned={() => {
            setStatus('Check-in is not connected yet.');
          }}
          style={styles.camera}
        />
      ) : null}
      {status ? <Text style={styles.status}>{status}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.purpleDark,
    flex: 1,
    padding: spacing.screen,
  },
  title: {
    color: colors.textOnPurple,
    ...type.screenTitle,
    marginBottom: 16,
  },
  codeCard: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    marginBottom: 16,
    padding: spacing.card,
  },
  codeHint: {
    color: colors.textSecondary,
    ...type.meta,
    marginTop: 12,
    textAlign: 'center',
  },
  muted: {
    color: 'rgba(255,255,255,0.72)',
    ...type.body,
    marginBottom: 16,
  },
  permission: {
    gap: 8,
  },
  link: {
    color: colors.goldAccent,
    fontWeight: '500',
  },
  camera: {
    borderRadius: radii.card,
    flex: 1,
    overflow: 'hidden',
  },
  status: {
    color: colors.goldAccent,
    marginTop: 12,
  },
});
