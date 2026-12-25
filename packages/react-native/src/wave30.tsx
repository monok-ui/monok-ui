import React from 'react';
import { evaluatePasswordStrength } from '@monok-ui/core';
import { useMonokNative } from './provider.js';
import { getRnPrimitives } from './runtime.js';
import { Meter } from './wave25.js';

export interface RnPasswordStrengthProps {
  password: string;
  minLength?: number;
  label?: string;
}

export function PasswordStrengthMeter({
  password,
  minLength = 8,
  label = 'Password strength',
}: RnPasswordStrengthProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const result = evaluatePasswordStrength(password, minLength);

  return (
    <View data-scope="password-strength" data-level={result.level} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.colors.fgPrimary }}>
          {result.level}
        </Text>
      </View>
      <Meter {...result.meterInput} label={label} />
    </View>
  );
}
