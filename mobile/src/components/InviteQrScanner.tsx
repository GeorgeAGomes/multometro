import { CameraView, useCameraPermissions, type BarcodeScanningResult, type BarcodeSettings } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, StyleSheet, Text, View } from 'react-native';
import { parseInviteQr } from '../features/groups/group-invites';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';

const qrSettings: BarcodeSettings = { barcodeTypes: ['qr'] };

export function InviteQrScanner({ onRead, paused, initiallyEnabled }: {
  onRead: (code: string) => void;
  paused: boolean;
  initiallyEnabled: boolean;
}) {
  const { colors, layout, radius, space, type } = useTheme();
  const [permission, requestPermission, getPermission] = useCameraPermissions({ get: false });
  const [wantsCamera, setWantsCamera] = useState(initiallyEnabled);
  const [foreground, setForeground] = useState(AppState.currentState === 'active' || AppState.currentState === null);
  const [asking, setAsking] = useState(false);
  const [locked, setLocked] = useState(false);
  const [cameraFailed, setCameraFailed] = useState(false);
  const [error, setError] = useState('');
  const readLock = useRef(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => setForeground(status === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (foreground && isFocused) {
      void getPermission().catch(() => {
        setError('Não foi possível verificar o acesso à câmera. Você pode digitar o código do convite.');
      });
    }
  }, [foreground, getPermission, isFocused]);

  const canPreview = wantsCamera && !!permission?.granted && foreground && isFocused && !cameraFailed;
  const canRead = canPreview && !paused && !locked;
  const needsSettings = permission?.canAskAgain === false && !permission.granted;

  async function openCamera() {
    if (asking) return;
    setWantsCamera(true);
    setError('');
    if (permission?.granted) return;

    setAsking(true);
    try {
      if (needsSettings) {
        await Linking.openSettings();
      } else {
        await requestPermission();
      }
    } catch {
      setError('Não foi possível abrir a câmera. Você pode digitar o código do convite.');
    } finally {
      setAsking(false);
    }
  }

  function scan({ data }: BarcodeScanningResult) {
    if (!canRead || readLock.current) return;
    readLock.current = true;
    setLocked(true);
    const code = parseInviteQr(data);
    if (!code) {
      setError('Esse QR não é um convite do Challenge Club.');
      return;
    }
    setError('');
    onRead(code);
  }

  function retryScan() {
    readLock.current = false;
    setLocked(false);
    setCameraFailed(false);
    setError('');
  }

  return (
    <View style={{ flex: 1, minHeight: layout.inviteScannerMinHeight, backgroundColor: colors.bg.scanner, overflow: 'hidden' }}>
      {canPreview ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={qrSettings}
          onBarcodeScanned={canRead ? scan : undefined}
          onMountError={() => {
            setCameraFailed(true);
            setError('A câmera não está disponível agora. Você pode digitar o código do convite.');
          }}
        />
      ) : null}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: space.lg, gap: space.md }}>
        {canPreview ? (
          <>
            <View
              accessible={false} pointerEvents="none"
              style={{
                width: layout.inviteScannerFrameSize, maxWidth: '100%', aspectRatio: 1,
                borderRadius: radius.lg, borderWidth: layout.selectedBorderWidth, borderColor: colors.bg.accent,
              }}
            />
            {error ? null : (
              <Text style={[type.callout, { color: colors.text.onScanner, textAlign: 'center', backgroundColor: colors.bg.scanner, borderRadius: radius.sm, padding: space.xs }]}>
                {paused ? 'Leitura pausada.' : locked ? 'QR lido.' : 'Aponte a câmera para o QR de convite.'}
              </Text>
            )}
            {locked && !paused ? <Button label="Escanear novamente" variant="secondary" onPress={retryScan} /> : null}
          </>
        ) : cameraFailed ? (
          <Button label="Tentar abrir câmera novamente" variant="secondary" onPress={retryScan} />
        ) : permission === null && !error ? (
          <ActivityIndicator accessibilityLabel="Verificando acesso à câmera" color={colors.text.onScanner} />
        ) : (
          <>
            <Text style={[type.callout, { color: colors.text.onScanner, textAlign: 'center' }]}>
              {needsSettings
                ? 'Dê acesso à câmera nos Ajustes para escanear. Se preferir, digite o código abaixo.'
                : 'A câmera lê o QR que alguém do grupo compartilhar. Você também pode digitar o código abaixo.'}
            </Text>
            <Button
              label={needsSettings ? 'Abrir Ajustes' : 'Usar câmera'}
              variant="secondary" loading={asking} disabled={paused} onPress={() => void openCamera()}
            />
          </>
        )}
        {error ? (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[
            type.callout, { color: colors.text.onScanner, textAlign: 'center', backgroundColor: colors.bg.scanner, borderRadius: radius.sm, padding: space.xs },
          ]}>
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
