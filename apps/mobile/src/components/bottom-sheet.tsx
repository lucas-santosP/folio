import type { ReactNode } from "react";
import { Modal, Pressable, View } from "react-native";
import Animated, { Keyframe } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import { dialog, emotionMarker, radii } from "@/theme/tokens";

type BottomSheetProps = {
  visible: boolean;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
};

const sheetEntering = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: emotionMarker.sheetEnterOffset }] },
  100: { opacity: 1, transform: [{ translateY: 0 }] },
}).duration(dialog.enterDuration);

export function BottomSheet({ visible, closeLabel, onClose, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.scrim}>
        <Pressable accessibilityLabel={closeLabel} onPress={onClose} style={styles.backdrop} />
        <Animated.View entering={sheetEntering} style={styles.sheet(insets.bottom)}>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrim: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: theme.colors.scrim,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: (bottomInset: number) => ({
    width: "100%",
    maxWidth: emotionMarker.sheetMaxWidth,
    paddingTop: dialog.paddingTop,
    paddingHorizontal: dialog.paddingHorizontal,
    paddingBottom: dialog.paddingBottom + bottomInset,
    gap: theme.spacing.sm,
    borderTopLeftRadius: radii.dialog,
    borderTopRightRadius: radii.dialog,
    backgroundColor: theme.colors.paper,
    shadowColor: theme.colors.ink,
    shadowOpacity: dialog.shadowOpacity,
    shadowRadius: dialog.shadowRadius,
    elevation: dialog.elevation,
  }),
}));
