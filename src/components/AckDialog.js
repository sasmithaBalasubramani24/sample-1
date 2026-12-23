/**
 * Cross-platform alert/confirm dialog.
 * react-native-web's Alert.alert is a no-op, so we use Modal to show
 * acknowledgement and confirmation popups consistently on web and native.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';

const AckContext = createContext(null);

export function AckProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const close = useCallback((action) => {
    setDialog(null);
    if (typeof action === 'function') {
      // Allow the modal to close before running navigation / state changes.
      setTimeout(action, 0);
    }
  }, []);

  const showAck = useCallback(
    (title, message, onOk) => {
      setDialog({
        title,
        message,
        buttons: [{ text: 'OK', style: 'default', onPress: onOk }],
      });
    },
    []
  );

  const confirm = useCallback(
    (title, message, { confirmLabel = 'OK', cancelLabel = 'Cancel', destructive = false, onConfirm, onCancel } = {}) => {
      setDialog({
        title,
        message,
        buttons: [
          { text: cancelLabel, style: 'cancel', onPress: onCancel },
          {
            text: confirmLabel,
            style: destructive ? 'destructive' : 'default',
            onPress: onConfirm,
          },
        ],
      });
    },
    []
  );

  const value = useMemo(() => ({ showAck, confirm }), [showAck, confirm]);

  return (
    <AckContext.Provider value={value}>
      {children}
      <Modal
        visible={Boolean(dialog)}
        transparent
        animationType="fade"
        onRequestClose={() => close()}
      >
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <View style={styles.iconRow}>
              <View style={styles.iconCircle}>
                <Ionicons
                  name={dialog?.buttons?.length > 1 ? 'help-outline' : 'checkmark-circle-outline'}
                  size={26}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.title}>{dialog?.title || ''}</Text>
            </View>

            {dialog?.message ? <Text style={styles.message}>{dialog.message}</Text> : null}

            <View style={styles.actions}>
              {(dialog?.buttons || []).map((button, index) => {
                const isCancel = button.style === 'cancel';
                const isDestructive = button.style === 'destructive';
                return (
                  <Pressable
                    key={`${button.text}-${index}`}
                    accessibilityRole="button"
                    onPress={() => close(button.onPress)}
                    style={[
                      styles.button,
                      isCancel && styles.buttonCancel,
                      isDestructive && styles.buttonDestructive,
                      dialog.buttons.length === 1 && styles.buttonFull,
                    ]}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        isCancel && styles.buttonTextCancel,
                        isDestructive && styles.buttonTextDestructive,
                      ]}
                    >
                      {button.text}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </AckContext.Provider>
  );
}

export function useAck() {
  const ctx = useContext(AckContext);
  if (!ctx) {
    throw new Error('useAck must be used inside an AckProvider.');
  }
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  message: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFull: {
    flex: 1,
  },
  buttonCancel: {
    backgroundColor: colors.surfaceAlt,
  },
  buttonDestructive: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
  },
  buttonTextCancel: {
    color: colors.text,
  },
  buttonTextDestructive: {
    color: colors.white,
  },
});
