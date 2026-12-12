import Svg, { Polygon } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import { ribbon } from "@/theme/tokens";

type RibbonProps = {
  width?: number;
  height?: number;
};

export function Ribbon({ width = ribbon.width, height = ribbon.height }: RibbonProps) {
  const { theme } = useUnistyles();
  const notchTop = height * (1 - ribbon.notchDepth);
  const points = `0,0 ${width},0 ${width},${height} ${width / 2},${notchTop} 0,${height}`;

  return (
    <Svg width={width} height={height} accessibilityElementsHidden importantForAccessibility="no">
      <Polygon points={points} fill={theme.colors.accent} />
    </Svg>
  );
}
