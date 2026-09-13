import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../lib/auth-context';
import { colors, radii, spacing, type } from '../lib/theme';

export default function QrCheckIn() {
  const { session, ready } = useAuth();
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<string | null>(null);

  if (!ready || !session) {
    return null;
  }

  if (!permission) {
    return <View style={styles.screen} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.screen}>
        <Ionicons color={colors.goldAccent} name="qr-code-outline" size={40} />
        <Text style={styles.title}>QR check-in</Text>
        <Text style={styles.muted}>
          Camera access is required to scan a check-in code.
        </Text>
        <Text onPress={requestPermission} style={styles.link}>
          Grant camera permission
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>QR check-in</Text>
      {eventId ? (
        <Text style={styles.muted}>Event {eventId}</Text>
      ) : (
        <Text style={styles.muted}>Scan the event QR code.</Text>
      )}
      <CameraView
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={() => {
          setStatus('Check-in is not connected yet.');
        }}
        style={styles.camera}
      />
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
    marginBottom: 8,
  },
  muted: {
    color: 'rgba(255,255,255,0.72)',
    ...type.body,
    marginBottom: 16,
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
