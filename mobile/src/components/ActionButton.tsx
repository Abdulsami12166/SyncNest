import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle
} from 'react-native';
import { palette } from '../theme/palette';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  tone?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
};

export function ActionButton({
  label,
  onPress,
  loading,
  disabled,
  tone = 'primary',
  style
}: Props) {
  const toneStyle = tones[tone];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        toneStyle.button,
        style,
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null
      ]}>
      {loading ? (
        <ActivityIndicator color={toneStyle.text.color} />
      ) : (
        <Text style={[styles.label, toneStyle.text]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }]
  },
  disabled: {
    opacity: 0.5
  }
});

const tones = {
  primary: StyleSheet.create({
    button: {
      backgroundColor: palette.accent
    },
    text: {
      color: palette.ink
    }
  }),
  secondary: StyleSheet.create({
    button: {
      backgroundColor: palette.panelSoft,
      borderWidth: 1,
      borderColor: palette.line
    },
    text: {
      color: palette.text
    }
  }),
  danger: StyleSheet.create({
    button: {
      backgroundColor: '#3a1823',
      borderWidth: 1,
      borderColor: '#6a2a3e'
    },
    text: {
      color: '#ffd1dc'
    }
  })
};
