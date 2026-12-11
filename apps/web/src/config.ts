import type { FirebaseConfig } from "@folio/shared";

export function readFirebaseConfig(): FirebaseConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) {
    return null;
  }
  const emulatorHost = import.meta.env.VITE_FIREBASE_EMULATOR_HOST;
  return emulatorHost ? { apiKey, projectId, emulatorHost } : { apiKey, projectId };
}
