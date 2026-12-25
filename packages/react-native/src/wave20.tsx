import React from 'react';
import { createWizardMachine, type WizardProps } from '@monok-ui/core';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function Wizard(props: WizardProps): React.ReactElement {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createWizardMachine, props);

  return (
    <View data-scope="wizard" data-completed={snapshot.completed ? 'true' : 'false'} style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {snapshot.steps.map((step) => (
          <View
            key={step.id}
            data-part="step"
            data-status={step.status}
            style={{
              flex: 1,
              paddingVertical: 6,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor:
                step.status === 'active'
                  ? tokens.colors.actionBackground
                  : step.status === 'completed'
                    ? tokens.colors.well
                    : tokens.colors.surface,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: step.status === 'active' ? tokens.colors.actionForeground : tokens.colors.fgPrimary,
              }}
            >
              {step.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Pressable
          disabled={!snapshot.canPrev}
          onPress={() => {
            haptics?.selection?.();
            send({ type: 'PREV' });
          }}
        >
          <Text style={{ color: snapshot.canPrev ? tokens.colors.fgPrimary : tokens.colors.fgSecondary }}>
            Back
          </Text>
        </Pressable>
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>
          {snapshot.progressPercent}%
        </Text>
        <Pressable
          disabled={!snapshot.canNext}
          onPress={() => {
            haptics?.impactLight?.();
            send({ type: 'NEXT' });
          }}
        >
          <Text style={{ fontWeight: '700', color: tokens.colors.actionBackground }}>
            {snapshot.isLastStep ? 'Finish' : 'Next'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
