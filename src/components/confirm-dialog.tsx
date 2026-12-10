import { Modal, Pressable, Text, View } from "react-native";
import Animated, { Keyframe } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";

import { dialog, radii, uiTypography } from "@/theme/tokens";

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  body: string;
  cancelLabel?: string;
  confirmLabel: string;
  tone: "danger" | "ink";
  onCancel: () => void;
  onConfirm: () => void;
};

const cardEntering = new Keyframe({
  0: { opacity: 0, transform: [{ scale: dialog.enterScale }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(dialog.enterDuration);

export function ConfirmDialog({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
  tone,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.scrim}>
        <Pressable
          accessibilityLabel={cancelLabel ?? confirmLabel}
          onPress={onCancel}
          style={styles.backdrop}
        />
        <Animated.View entering={cardEntering} accessibilityRole="alert" style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.body}>{body}</Text>
          <View style={styles.actions}>
            {cancelLabel ? (
              <Pressable accessibilityRole="button" onPress={onCancel} style={styles.button}>
                <Text style={styles.cancelLabel}>{cancelLabel}</Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={[styles.button, styles.confirm(tone)]}
            >
              <Text style={styles.confirmLabel(tone)}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrim: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.scrim,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    width: "100%",
    maxWidth: dialog.maxWidth,
    paddingTop: dialog.paddingTop,
    paddingHorizontal: dialog.paddingHorizontal,
    paddingBottom: dialog.paddingBottom,
    gap: theme.spacing.md,
    borderRadius: radii.dialog,
    backgroundColor: theme.colors.paper,
    shadowColor: theme.colors.ink,
    shadowOpacity: dialog.shadowOpacity,
    shadowRadius: dialog.shadowRadius,
    elevation: dialog.elevation,
  },
  title: {
    ...uiTypography.dialogTitle,
    color: theme.colors.ink,
  },
  body: {
    ...uiTypography.dialogBody,
    color: theme.colors.inkMuted,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  button: {
    minHeight: theme.spacing.touchTarget,
    minWidth: dialog.buttonMinWidth,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.button,
  },
  cancelLabel: {
    ...uiTypography.button,
    color: theme.colors.ink,
  },
  confirm: (tone: "danger" | "ink") => ({
    backgroundColor: tone === "danger" ? theme.colors.danger : theme.colors.ink,
  }),
  confirmLabel: (tone: "danger" | "ink") => ({
    ...uiTypography.button,
    color: tone === "danger" ? theme.colors.onDanger : theme.colors.paper,
  }),
}));
