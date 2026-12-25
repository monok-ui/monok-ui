import React from 'react';
import { createEditableMachine, type EditableProps, type LivePoliteness } from '@monok-ui/core';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function Editable({
  placeholder = 'Tap to edit',
  ...props
}: EditableProps): React.ReactElement {
  const { View, Pressable, Text, TextInput } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createEditableMachine, props);

  if (snapshot.editing && TextInput) {
    return (
      <View data-scope="editable" data-state="editing">
        <TextInput
          value={snapshot.draft}
          onChangeText={(value: string) => send({ type: 'CHANGE', value })}
          onBlur={() => send({ type: 'BLUR' })}
          onSubmitEditing={() => {
            haptics?.selection?.();
            send({ type: 'COMMIT' });
          }}
          style={{
            paddingVertical: 6,
            paddingHorizontal: 10,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: tokens.colors.actionBackground,
            color: tokens.colors.fgPrimary,
            backgroundColor: tokens.colors.surface,
          }}
        />
      </View>
    );
  }

  return (
    <Pressable
      data-scope="editable"
      data-state="preview"
      disabled={snapshot.disabled}
      onPress={() => send({ type: 'EDIT' })}
    >
      <Text
        style={{
          color: snapshot.isEmpty ? tokens.colors.fgSecondary : tokens.colors.fgPrimary,
          paddingVertical: 6,
          paddingHorizontal: 10,
        }}
      >
        {snapshot.isEmpty ? placeholder : snapshot.value}
      </Text>
    </Pressable>
  );
}

export function LiveRegion({
  message,
  politeness = 'polite',
}: {
  message: string;
  politeness?: LivePoliteness;
}): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  return (
    <View
      data-scope="live-region"
      accessibilityLiveRegion={politeness === 'assertive' ? 'assertive' : 'polite'}
    >
      <Text>{message}</Text>
    </View>
  );
}
