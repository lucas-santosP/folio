import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { radii } from "@/theme/tokens";

type SegmentedOption<TValue extends string> = {
  value: TValue;
  accessibilityLabel: string;
  render: (selected: boolean) => ReactNode;
};

type SegmentedControlProps<TValue extends string> = {
  options: readonly SegmentedOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
};

export function SegmentedControl<TValue extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<TValue>) {
  return (
    <View accessibilityRole="radiogroup" style={styles.track}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.accessibilityLabel}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={styles.segment(selected)}
          >
            {option.render(selected)}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  track: {
    flexDirection: "row",
    gap: theme.spacing.xs,
    padding: theme.spacing.xs,
    borderRadius: radii.segmentTrack,
    backgroundColor: theme.colors.track,
  },
  segment: (selected: boolean) => ({
    flex: 1,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.segment,
    backgroundColor: selected ? theme.colors.segmentSelected : "transparent",
  }),
}));
