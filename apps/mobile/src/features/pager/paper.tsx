import type { ReactNode } from "react";
import { ImageBackground } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

const grainLight = require("../../../assets/textures/grain-light.png");
const grainDark = require("../../../assets/textures/grain-dark.png");

type PaperProps = {
  children: ReactNode;
};

export function Paper({ children }: PaperProps) {
  const { rt } = useUnistyles();
  return (
    <ImageBackground
      source={rt.themeName === "dark" ? grainDark : grainLight}
      resizeMode="repeat"
      style={styles.paper}
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create((theme) => ({
  paper: {
    flex: 1,
    backgroundColor: theme.colors.paper,
  },
}));
