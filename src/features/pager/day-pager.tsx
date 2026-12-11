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

import { addDays, compareLocalDates, dayIndex, type LocalDate } from "@/lib/dates";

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
  renderPage: (date: LocalDate, isCurrent: boolean, turnPage: (delta: -1 | 1) => void) => ReactNode;
};

type PageSlotProps = {
  index: number;
  width: number;
  position: SharedValue<number>;
  isCurrent: boolean;
  children: ReactNode;
};

function PageSlot({ index, width, position, isCurrent, children }: PageSlotProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: index * width - position.get() }],
  }));
  return (
    <Animated.View
      importantForAccessibility={isCurrent ? "auto" : "no-hide-descendants"}
      accessibilityElementsHidden={!isCurrent}
      style={[styles.slot, animatedStyle]}
    >
      {children}
    </Animated.View>
  );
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
  const currentIndex = dayIndex(date);
  const position = useSharedValue(currentIndex * width);
  const center = useSharedValue(currentIndex * width);
  const hasPrevious = compareLocalDates(date, earliest) > 0;
  const hasNext = compareLocalDates(date, latest) < 0;

  useLayoutEffect(() => {
    const target = currentIndex * width;
    center.set(target);
    if (position.get() !== target) {
      position.set(target);
    }
  }, [currentIndex, width, center, position]);

  function turn(delta: number) {
    onDateChange(addDays(date, delta));
  }

  function turnPage(delta: -1 | 1) {
    const turning = center.get() !== currentIndex * width;
    if (turning || (delta < 0 && !hasPrevious) || (delta > 0 && !hasNext)) {
      return;
    }
    const target = center.get() + delta * width;
    center.set(target);
    position.set(
      withTiming(target, { duration: TURN_DURATION }, (finished) => {
        if (finished) {
          scheduleOnRN(turn, delta);
        }
      }),
    );
  }

  const pan = Gesture.Pan()
    .enabled(swipeEnabled)
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      const blocked =
        (event.translationX > 0 && !hasPrevious) || (event.translationX < 0 && !hasNext);
      const drag = blocked ? event.translationX * EDGE_RESISTANCE : event.translationX;
      position.set(center.get() - drag);
    })
    .onEnd((event) => {
      const threshold = width * SWIPE_DISTANCE_RATIO;
      const goPrevious =
        hasPrevious && (event.translationX > threshold || event.velocityX > SWIPE_VELOCITY);
      const goNext =
        hasNext && (event.translationX < -threshold || event.velocityX < -SWIPE_VELOCITY);
      if (goPrevious || goNext) {
        const delta = goPrevious ? -1 : 1;
        const target = center.get() + delta * width;
        center.set(target);
        position.set(
          withTiming(target, { duration: TURN_DURATION }, (finished) => {
            if (finished) {
              scheduleOnRN(turn, delta);
            }
          }),
        );
        return;
      }
      position.set(withSpring(center.get()));
    });

  const previousDate = addDays(date, -1);
  const nextDate = addDays(date, 1);

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.container}>
        {hasPrevious ? (
          <PageSlot
            key={previousDate}
            index={currentIndex - 1}
            width={width}
            position={position}
            isCurrent={false}
          >
            {renderPage(previousDate, false, turnPage)}
          </PageSlot>
        ) : null}
        <PageSlot key={date} index={currentIndex} width={width} position={position} isCurrent>
          {renderPage(date, true, turnPage)}
        </PageSlot>
        {hasNext ? (
          <PageSlot
            key={nextDate}
            index={currentIndex + 1}
            width={width}
            position={position}
            isCurrent={false}
          >
            {renderPage(nextDate, false, turnPage)}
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
