import type { ConfigContext, ExpoConfig } from "expo/config";

type AppVariant = "development" | "staging" | "production";

type VariantConfig = {
  name: string;
  identifier: string;
  scheme: string;
};

const baseIdentifier = "dev.lucassantosp.folio";

const variants: Record<AppVariant, VariantConfig> = {
  development: { name: "Folio Dev", identifier: `${baseIdentifier}.dev`, scheme: "folio-dev" },
  staging: {
    name: "Folio Staging",
    identifier: `${baseIdentifier}.staging`,
    scheme: "folio-staging",
  },
  production: { name: "Folio", identifier: baseIdentifier, scheme: "folio" },
};

function readVariant(): AppVariant {
  const value = process.env.APP_VARIANT;
  if (value === "staging" || value === "production") {
    return value;
  }
  return "development";
}

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const variant = variants[readVariant()];
  const slug = config.slug;
  if (!slug) {
    throw new Error("app.json must define expo.slug");
  }
  return {
    ...config,
    slug,
    name: variant.name,
    scheme: variant.scheme,
    ios: { ...config.ios, bundleIdentifier: variant.identifier },
    android: { ...config.android, package: variant.identifier },
  };
}
