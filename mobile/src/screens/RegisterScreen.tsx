import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FormCard } from '../components/FormCard';
import { Field } from '../components/Field';
import { ActionButton } from '../components/ActionButton';
import { palette } from '../theme/palette';

type Props = {
  onSubmit: (payload: { name: string; email: string; password: string }) => Promise<void>;
  onSwitch: () => void;
  loading: boolean;
  error: string;
};

export function RegisterScreen({ onSubmit, onSwitch, loading, error }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <FormCard
      eyebrow="Create account"
      title="Build your own pocket drive"
      subtitle="Register first, then sign in and manage files from a crisp native Android app.">
      <Field label="Full name" value={name} onChangeText={setName} placeholder="Sami Khan" />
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
        placeholder="Minimum 6 characters"
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <ActionButton
        label="Register"
        loading={loading}
        onPress={() => onSubmit({ name, email, password })}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already registered?</Text>
        <Pressable onPress={onSwitch}>
          <Text style={styles.link}>Open login</Text>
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
