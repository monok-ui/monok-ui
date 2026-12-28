import React, { useEffect, useSyncExternalStore } from 'react';
import { createToastApi, EMPTY_TOAST_SNAPSHOT, type ToastTone } from '@monok-ui/core';
import { CrossIcon } from './internal/icons.js';
import { Panel, Portal, usePopupStyles } from './internal/popup.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives } from './runtime.js';

const { toast, getToastQueue, getToastAction } = createToastApi();

export { toast };

export interface NativeToasterProps {
  /** Edge the toasts stack from. */
  position?: 'top' | 'bottom';
  /** Distance from that edge. Add the safe area inset of your app here. */
  offset?: number;
  /** Most toasts kept on screen. Older ones are dropped. */
  maxVisible?: number;
  /** Default time on screen, in milliseconds. */
  durationMs?: number;
}

const subscribe = (onChange: () => void) => getToastQueue().subscribe(onChange);
const read = () => getToastQueue().getSnapshot();
const readEmpty = () => EMPTY_TOAST_SNAPSHOT;

/** Shows the toasts created with `toast()`. Render one inside the provider. */
export function Toaster({
  position = 'bottom',
  offset = 32,
  maxVisible = 3,
  durationMs = 4000,
}: NativeToasterProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { tokens, messages } = useMonokNative();
  const styles = usePopupStyles();
  const snapshot = useSyncExternalStore(subscribe, read, readEmpty);
  useEffect(() => {
    getToastQueue().patchProps({ maxVisible, defaultDurationMs: durationMs });
  }, [maxVisible, durationMs]);

  const { colors } = tokens;
  const dots: Partial<Record<ToastTone, string>> = {
    success: colors.successAccent,
    error: colors.danger,
    warning: colors.amber,
    info: colors.accent,
  };
  const dismiss = (id: string) => getToastQueue().send({ type: 'DISMISS', id });

  return (
    <Portal>
      <View
        aria-live="polite"
        pointerEvents="box-none"
        style={{ position: 'absolute', left: 16, right: 16, [position]: offset, alignItems: 'center', gap: 10, zIndex: 10 }}
      >
        {snapshot.items.map((item) => {
          const action = getToastAction(item.id);
          const dot = dots[item.tone];
          return (
            <Panel
              key={item.id}
              enterFrom={0.85}
              role={item.tone === 'error' ? 'alert' : undefined}
              style={{ ...styles.panel, ...styles.toast, width: '100%', maxWidth: 420 }}
            >
              {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} /> : null}
              <View style={{ flex: 1, paddingVertical: 4 }}>
                <Text style={{ ...styles.rowText, fontWeight: '600' }}>
                  {item.count > 1 ? `${item.title} (${item.count})` : item.title}
                </Text>
                {item.description ? <Text style={styles.secondary}>{item.description}</Text> : null}
              </View>
              {action ? (
                <Pressable
                  role="button"
                  hitSlop={6}
                  onPress={() => {
                    action.onClick();
                    dismiss(item.id);
                  }}
                  style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.well }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.fgPrimary }}>{action.label}</Text>
                </Pressable>
              ) : null}
              <Pressable
                role="button"
                aria-label={messages.dismiss}
                hitSlop={8}
                onPress={() => dismiss(item.id)}
                style={styles.toastClose}
              >
                <CrossIcon size={12} color={colors.fgSecondary} />
              </Pressable>
            </Panel>
          );
        })}
      </View>
    </Portal>
  );
}
