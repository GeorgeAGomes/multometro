import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { backend } from '../src/lib/firebase';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}

function RootStack() {
  const { colors } = useTheme();
  const [user, setUser] = useState<User | null | undefined>(backend ? undefined : null);

  useEffect(() => {
    if (backend) return onAuthStateChanged(backend.auth, setUser);
  }, []);

  if (user === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg.screen, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.text.link} accessibilityLabel="Carregando sua conta" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.screen } }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)/index" />
          <Stack.Screen name="(auth)/entrar" />
        </Stack.Protected>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(app)/inicio" />
          <Stack.Screen name="(app)/perfil" />
          <Stack.Screen name="(app)/entrar-no-grupo" options={{ presentation: 'modal' }} />
          <Stack.Screen name="(app)/novo-grupo" />
          <Stack.Screen name="(app)/novo-grupo/nome" />
          <Stack.Screen
            name="(app)/convidar/[groupId]"
            options={{
              presentation: 'transparentModal', animation: 'none', gestureEnabled: false,
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack.Protected>
        <Stack.Screen name="convite/[code]" />
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen name="_catalogo" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
