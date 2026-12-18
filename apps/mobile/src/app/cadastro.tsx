import { PASSWORD_MIN_LENGTH } from '@weplace/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Field, FormError, styles } from '@/components/ui';
import { errorState } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function RegisterScreen() {
  const { register, verifyEmail } = useAuth();
  const router = useRouter();
  const { confirmar } = useLocalSearchParams<{ confirmar?: string }>();

  const [step, setStep] = useState<'dados' | 'codigo'>(confirmar ? 'codigo' : 'dados');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(confirmar ?? '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await action();
    } catch (err) {
      const state = errorState(err);
      setError(state.message);
      setFields(state.fields);
    } finally {
      setBusy(false);
    }
  }

  if (step === 'codigo') {
    return (
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <Text style={styles.text}>
          Enviamos um código de 6 dígitos para {email || 'seu e-mail'}. Ele vale por 10 minutos.
        </Text>
        <FormError message={error} />
        {confirmar ? (
          <>
            <Field label="E-mail" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <Field label="Senha" secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword} />
          </>
        ) : null}
        <Field
          label="Código"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, ''))}
          error={fields.code}
          style={{ letterSpacing: 8, fontSize: 20 }}
        />
        <Button
          busy={busy}
          onPress={() =>
            void run(async () => {
              await verifyEmail(email.trim(), code, password);
              router.dismissTo('/');
            })
          }
        >
          Confirmar e entrar
        </Button>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <FormError message={error} />
      <Field label="Nome" autoComplete="name" value={name} onChangeText={setName} error={fields.name} />
      <Field
        label="E-mail"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={fields.email}
      />
      <Field
        label={`Senha (mínimo ${PASSWORD_MIN_LENGTH} caracteres)`}
        secureTextEntry
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
        error={fields.password}
      />
      <Button
        busy={busy}
        onPress={() =>
          void run(async () => {
            await register(name.trim(), email.trim(), password);
            setStep('codigo');
          })
        }
      >
        Criar conta
      </Button>
    </ScrollView>
  );
}
