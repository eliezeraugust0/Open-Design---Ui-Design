import { afterEach, describe, expect, it } from "vitest";

import { resolveToolPackConfig } from "../src/config.js";

const savedTelemetryRelayUrl = process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL;
const savedPosthogKey = process.env.POSTHOG_KEY;
const savedPosthogHost = process.env.POSTHOG_HOST;
const savedWebOutputMode = process.env.OD_WEB_OUTPUT_MODE;

afterEach(() => {
  if (savedTelemetryRelayUrl == null) {
    delete process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL;
  } else {
    process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL = savedTelemetryRelayUrl;
  }
  if (savedPosthogKey == null) {
    delete process.env.POSTHOG_KEY;
  } else {
    process.env.POSTHOG_KEY = savedPosthogKey;
  }
  if (savedPosthogHost == null) {
    delete process.env.POSTHOG_HOST;
  } else {
    process.env.POSTHOG_HOST = savedPosthogHost;
  }
  if (savedWebOutputMode == null) {
    delete process.env.OD_WEB_OUTPUT_MODE;
  } else {
    process.env.OD_WEB_OUTPUT_MODE = savedWebOutputMode;
  }
});

describe("resolveToolPackConfig telemetry relay", () => {
  it("reads and normalizes OPEN_DESIGN_TELEMETRY_RELAY_URL for packaged config", () => {
    process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL = "https://telemetry.open-design.ai/api/langfuse//";
    const config = resolveToolPackConfig("mac", { namespace: "telemetry-test" });
    expect(config.telemetryRelayUrl).toBe("https://telemetry.open-design.ai/api/langfuse");
  });

  it("rejects invalid telemetry relay URLs", () => {
    process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL = "not-a-url";
    expect(() => resolveToolPackConfig("mac")).toThrow(
      /OPEN_DESIGN_TELEMETRY_RELAY_URL must be an absolute https URL/,
    );
  });

  it("rejects plaintext telemetry relay URLs for packaged config", () => {
    process.env.OPEN_DESIGN_TELEMETRY_RELAY_URL = "http://telemetry.open-design.ai/api/langfuse";
    expect(() => resolveToolPackConfig("mac")).toThrow(
      /OPEN_DESIGN_TELEMETRY_RELAY_URL must use https/,
    );
  });
});

describe("resolveToolPackConfig PostHog analytics", () => {
  it("bakes POSTHOG_KEY into packaged config when set at build time", () => {
    process.env.POSTHOG_KEY = "phc_test_abc123";
    process.env.POSTHOG_HOST = "https://us.i.posthog.com";
    const config = resolveToolPackConfig("mac", { namespace: "analytics-test" });
    expect(config.posthogKey).toBe("phc_test_abc123");
    expect(config.posthogHost).toBe("https://us.i.posthog.com");
  });

  it("omits POSTHOG_KEY for fork builds that lack the secret", () => {
    delete process.env.POSTHOG_KEY;
    delete process.env.POSTHOG_HOST;
    const config = resolveToolPackConfig("mac", { namespace: "analytics-test" });
    expect(config.posthogKey).toBeUndefined();
    expect(config.posthogHost).toBeUndefined();
  });

  it("rejects POSTHOG_KEY values that contain whitespace", () => {
    process.env.POSTHOG_KEY = "phc_test abc";
    expect(() => resolveToolPackConfig("mac")).toThrow(
      /POSTHOG_KEY contains whitespace/,
    );
  });

  it("rejects invalid POSTHOG_HOST URLs", () => {
    process.env.POSTHOG_KEY = "phc_test_abc";
    process.env.POSTHOG_HOST = "not-a-url";
    expect(() => resolveToolPackConfig("mac")).toThrow(/POSTHOG_HOST must be an absolute URL/);
  });

  it("strips trailing slashes from POSTHOG_HOST", () => {
    process.env.POSTHOG_KEY = "phc_test_abc";
    process.env.POSTHOG_HOST = "https://eu.i.posthog.com///";
    const config = resolveToolPackConfig("mac");
    expect(config.posthogHost).toBe("https://eu.i.posthog.com");
  });
});

describe("resolveToolPackConfig build output", () => {
  it("defaults win to nsis and mac/linux to all", () => {
    expect(resolveToolPackConfig("win").to).toBe("nsis");
    expect(resolveToolPackConfig("mac").to).toBe("all");
    expect(resolveToolPackConfig("linux").to).toBe("all");
  });

  it("rejects --to targets that the platform does not support", () => {
    expect(() => resolveToolPackConfig("mac", { to: "nsis" })).toThrow(
      /unsupported mac --to target: nsis/,
    );
    expect(() => resolveToolPackConfig("win", { to: "dmg" })).toThrow(
      /unsupported win --to target: dmg/,
    );
    expect(() => resolveToolPackConfig("linux", { to: "nsis" })).toThrow(
      /unsupported linux --to target: nsis/,
    );
  });
});

describe("resolveToolPackConfig mac compression", () => {
  it("defaults to normal when --mac-compression is omitted", () => {
    expect(resolveToolPackConfig("mac").macCompression).toBe("normal");
  });

  it("rejects unsupported --mac-compression values", () => {
    expect(() => resolveToolPackConfig("mac", { macCompression: "ultra" })).toThrow(
      /unsupported mac --mac-compression value: ultra/,
    );
  });
});

describe("resolveToolPackConfig app version", () => {
  it("rejects empty --app-version", () => {
    expect(() => resolveToolPackConfig("mac", { appVersion: "  " })).toThrow(
      /--app-version must not be empty/,
    );
  });

  it("rejects --app-version values that contain whitespace", () => {
    expect(() => resolveToolPackConfig("mac", { appVersion: "1.2.3 beta" })).toThrow(
      /--app-version must not contain whitespace: 1\.2\.3 beta/,
    );
  });
});

describe("resolveToolPackConfig web output mode", () => {
  it("forces linux to server output regardless of OD_WEB_OUTPUT_MODE", () => {
    process.env.OD_WEB_OUTPUT_MODE = "standalone";
    expect(resolveToolPackConfig("linux").webOutputMode).toBe("server");
  });

  it("defaults mac and win to standalone when OD_WEB_OUTPUT_MODE is unset", () => {
    delete process.env.OD_WEB_OUTPUT_MODE;
    expect(resolveToolPackConfig("mac").webOutputMode).toBe("standalone");
    expect(resolveToolPackConfig("win").webOutputMode).toBe("standalone");
  });

  it("rejects unsupported OD_WEB_OUTPUT_MODE values on non-linux platforms", () => {
    process.env.OD_WEB_OUTPUT_MODE = "edge";
    expect(() => resolveToolPackConfig("mac")).toThrow(
      /unsupported OD_WEB_OUTPUT_MODE value: edge/,
    );
  });
});
