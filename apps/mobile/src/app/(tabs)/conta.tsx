import { Link } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, styles } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function AccountScreen() {
  const { status, user, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  if (status === 'loading') return null;
  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Sua conta</Text>
        <Text style={[styles.text, { textAlign: 'center' }]}>
          Entre para anunciar vagas e, em breve, encontrar quem divide apartamento com você.
        </Text>
        <Link href="/entrar" style={styles.link}>
          Entrar
        </Link>
        <Link href="/cadastro" style={styles.link}>
          Criar conta
        </Link>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>{user.name}</Text>
      <Text style={styles.muted}>{user.email}</Text>
      <Button
        variant="secondary"
        busy={busy}
        onPress={() => {
          setBusy(true);
          void logout().finally(() => setBusy(false));
        }}
      >
        Sair
      </Button>
    </ScrollView>
  );
}
