import type { FirebaseConfig } from "@folio/shared";

export type ShareConfig = {
  firebase: FirebaseConfig;
  baseUrl: string;
};

export function readShareConfig(): ShareConfig | null {
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  const baseUrl = process.env.EXPO_PUBLIC_SHARE_BASE_URL;
  if (!apiKey || !projectId || !baseUrl) {
    return null;
  }
  const emulatorHost = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST;
  return {
    firebase: emulatorHost ? { apiKey, projectId, emulatorHost } : { apiKey, projectId },
    baseUrl,
  };
}

export function isSharingAvailable(): boolean {
  return readShareConfig() !== null;
}
