import { useState } from 'react';
import { Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '../lib/auth-context';
import { supabase } from '../lib/supabase';
import type { CheckInPayload } from '../types';

function parseCheckInPayload(raw: string): CheckInPayload | null {
  try {
    const parsed = JSON.parse(raw) as CheckInPayload;
    if (!parsed.eventId || !parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function QrCheckIn() {
  const { session, ready } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);

  if (!ready || !session) {
    return null;
  }

  async function handleScan(data: string) {
    if (!scanning) {
      return;
    }

    setScanning(false);

    const payload = parseCheckInPayload(data);
    if (!payload) {
      setStatus('Invalid QR code.');
      setScanning(true);
      return;
    }

    if (Date.now() > payload.expiresAt) {
      setStatus('This check-in code has expired.');
      return;
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setStatus('You must be signed in to check in.');
      return;
    }

    const { error: insertError } = await supabase.from('attendance').insert({
      event_id: payload.eventId,
      user_id: user.id,
    });

    if (insertError) {
      setStatus(insertError.message);
      setScanning(true);
      return;
    }

    setStatus('Checked in.');
  }

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View>
        <Text>Camera access is required to scan a check-in code.</Text>
        <Text onPress={requestPermission}>Grant camera permission</Text>
      </View>
    );
  }

  return (
    <View>
      <CameraView
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          handleScan(data);
        }}
      />
      {status ? <Text>{status}</Text> : <Text>Scan the event QR code.</Text>}
    </View>
  );
}
