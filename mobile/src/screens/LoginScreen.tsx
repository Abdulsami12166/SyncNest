import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FormCard } from '../components/FormCard';
import { Field } from '../components/Field';
import { ActionButton } from '../components/ActionButton';
import { palette } from '../theme/palette';

type Props = {
  onSubmit: (payload: { email: string; password: string }) => Promise<void>;
  onSwitch: () => void;
  loading: boolean;
  error: string;
};

export function LoginScreen({ onSubmit, onSwitch, loading, error }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <FormCard
      eyebrow="Welcome back"
      title="Sign in to your drive"
      subtitle="JWT keeps the file routes private, and your session stays on the device until you log out.">
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="sami@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <ActionButton
        label="Login"
        loading={loading}
        onPress={() => onSubmit({ email, password })}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Need an account?</Text>
        <Pressable onPress={onSwitch}>
          <Text style={styles.link}>Back to register</Text>
        </Pressable>
      </View>
    </FormCard>
  );
}

const styles = StyleSheet.create({
  error: {
    color: palette.danger,
    marginBottom: 16
  },
  footer: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6
  },
  footerText: {
    color: palette.muted
  },
  link: {
    color: palette.accent,
    fontWeight: '700'
  }
});
