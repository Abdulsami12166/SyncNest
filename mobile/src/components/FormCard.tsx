import React, { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { palette } from '../theme/palette';

type Props = PropsWithChildren<{
  eyebrow: string;
  title: string;
  subtitle: string;
}>;

export function FormCard({ eyebrow, title, subtitle, children }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.panel,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: palette.line
  },
  eyebrow: {
    color: palette.gold,
    letterSpacing: 2.5,
    fontSize: 11,
    marginBottom: 12,
    textTransform: 'uppercase'
  },
  title: {
    color: palette.text,
    fontSize: 30,
    fontWeight: '800'
  },
  subtitle: {
    color: palette.muted,
    marginTop: 10,
    marginBottom: 24,
    lineHeight: 21
  }
});
