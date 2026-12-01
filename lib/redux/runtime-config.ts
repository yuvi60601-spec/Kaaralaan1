

export interface RuntimeConfig {
  apiUrl: string;
  env: string;
  cdnUrl: string;
}

const DEFAULT_CONFIG: RuntimeConfig = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  env: "development",
  cdnUrl: ""
};

export const getRuntimeConfig = (): RuntimeConfig => {
  if (typeof window === "undefined") {
    const cdnUrl = process.env.CDN_URL || DEFAULT_CONFIG.cdnUrl;

    return {
      apiUrl: process.env.API_URL || DEFAULT_CONFIG.apiUrl,
      env: process.env.ENV || DEFAULT_CONFIG.env,
      cdnUrl: cdnUrl,
    };
  }

  if (typeof window !== "undefined" && (window as any).__RUNTIME_CONFIG__) {
    return (window as any).__RUNTIME_CONFIG__;
  }

  console.warn("Runtime config not found, using defaults");
  return DEFAULT_CONFIG;
};

export const getConfigValue = (key: keyof RuntimeConfig): string => {
  return getRuntimeConfig()[key];
};
