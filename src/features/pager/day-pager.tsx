import { useLayoutEffect, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { scheduleOnRN } from "react-native-worklets";

import { addDays, compareLocalDates, type LocalDate } from "@/lib/dates";

const SWIPE_DISTANCE_RATIO = 0.25;
const SWIPE_VELOCITY = 800;
const EDGE_RESISTANCE = 0.2;
const TURN_DURATION = 220;

type DayPagerProps = {
  date: LocalDate;
  earliest: LocalDate;
  latest: LocalDate;
  swipeEnabled: boolean;
  onDateChange: (date: LocalDate) => void;
  renderPage: (date: LocalDate, isCurrent: boolean) => ReactNode;
};

type PageSlotProps = {
  offset: -1 | 0 | 1;
  width: number;
  translateX: SharedValue<number>;
  children: ReactNode;
};

function PageSlot({ offset, width, translateX, children }: PageSlotProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() + offset * width }],
  }));
  return <Animated.View style={[styles.slot, animatedStyle]}>{children}</Animated.View>;
}

export function DayPager({
  date,
  earliest,
  latest,
  swipeEnabled,
  onDateChange,
  renderPage,
}: DayPagerProps) {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const hasPrevious = compareLocalDates(date, earliest) > 0;
  const hasNext = compareLocalDates(date, latest) < 0;

  useLayoutEffect(() => {
    translateX.set(0);
  }, [date, translateX]);

  function turn(delta: number) {
    onDateChange(addDays(date, delta));
  }

  const pan = Gesture.Pan()
    .enabled(swipeEnabled)
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      const blocked =
        (event.translationX > 0 && !hasPrevious) || (event.translationX < 0 && !hasNext);
      translateX.set(blocked ? event.translationX * EDGE_RESISTANCE : event.translationX);
    })
    .onEnd((event) => {
      const threshold = width * SWIPE_DISTANCE_RATIO;
      const goPrevious =
        hasPrevious && (event.translationX > threshold || event.velocityX > SWIPE_VELOCITY);
      const goNext =
        hasNext && (event.translationX < -threshold || event.velocityX < -SWIPE_VELOCITY);
      if (goPrevious) {
        translateX.set(
          withTiming(width, { duration: TURN_DURATION }, (finished) => {
            if (finished) {
              scheduleOnRN(turn, -1);
            }
          }),
        );
        return;
      }
      if (goNext) {
        translateX.set(
          withTiming(-width, { duration: TURN_DURATION }, (finished) => {
            if (finished) {
              scheduleOnRN(turn, 1);
            }
          }),
        );
        return;
      }
      translateX.set(withSpring(0));
    });

  const previousDate = addDays(date, -1);
  const nextDate = addDays(date, 1);

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.container}>
        {hasPrevious ? (
          <PageSlot key={previousDate} offset={-1} width={width} translateX={translateX}>
            {renderPage(previousDate, false)}
          </PageSlot>
        ) : null}
        <PageSlot key={date} offset={0} width={width} translateX={translateX}>
          {renderPage(date, true)}
        </PageSlot>
        {hasNext ? (
          <PageSlot key={nextDate} offset={1} width={width} translateX={translateX}>
            {renderPage(nextDate, false)}
          </PageSlot>
        ) : null}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  slot: {
    ...StyleSheet.absoluteFillObject,
  },
});
