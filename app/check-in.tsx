import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../lib/auth-context';
import { colors } from '../lib/theme';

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
        <Ionicons color={colors.purple} name="qr-code-outline" size={40} />
        <Text style={styles.title}>QR Check-In</Text>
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
      <Text style={styles.title}>QR Check-In</Text>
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
    backgroundColor: colors.surface,
    flex: 1,
    padding: 20,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  muted: {
    color: colors.textMuted,
    marginBottom: 16,
  },
  link: {
    color: colors.purple,
    fontWeight: '600',
  },
  camera: {
    borderRadius: 16,
    flex: 1,
    overflow: 'hidden',
  },
  status: {
    color: colors.purple,
    marginTop: 12,
  },
});
