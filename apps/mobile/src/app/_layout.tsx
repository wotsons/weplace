import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/components/ui';
import { AuthProvider } from '@/lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: colors.brand700, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="anuncios/[id]" options={{ title: 'Anúncio' }} />
        <Stack.Screen name="entrar" options={{ title: 'Entrar', presentation: 'modal' }} />
        <Stack.Screen name="cadastro" options={{ title: 'Criar conta', presentation: 'modal' }} />
      </Stack>
    </AuthProvider>
  );
}
