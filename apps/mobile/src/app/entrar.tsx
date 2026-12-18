import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, Field, FormError, styles } from '@/components/ui';
import { ApiError, errorState } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    setUnverified(false);
    try {
      await login(email.trim(), password);
      router.dismissTo('/');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') setUnverified(true);
      setError(errorState(err).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <FormError message={error} />
      {unverified ? (
        <Link href={{ pathname: '/cadastro', params: { confirmar: email.trim() } }} style={styles.link}>
          Confirmar meu e-mail
        </Link>
      ) : null}
      <Field
        label="E-mail"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Field label="Senha" secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword} />
      <Button busy={busy} onPress={() => void submit()}>
        Entrar
      </Button>
      <Link href="/cadastro" style={styles.link}>
        Ainda não tem conta? Criar conta
      </Link>
    </ScrollView>
  );
}
