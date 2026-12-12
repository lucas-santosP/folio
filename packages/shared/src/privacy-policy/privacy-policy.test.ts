import { describe, expect, test } from "bun:test";

import { privacyPolicies, privacyPolicyFor } from "./index";

describe("privacyPolicyFor", () => {
  test("returns the exact locale", () => {
    expect(privacyPolicyFor("en").locale).toBe("en");
  });

  test("matches by language when the region differs", () => {
    expect(privacyPolicyFor("en-GB").locale).toBe("en");
    expect(privacyPolicyFor("en_US").locale).toBe("en");
  });

  test("falls back to English for an unknown language", () => {
    expect(privacyPolicyFor("ja-JP").locale).toBe("en");
    expect(privacyPolicyFor("").locale).toBe("en");
  });
});

describe("privacy policies", () => {
  test("every locale has content in every section", () => {
    for (const policy of Object.values(privacyPolicies)) {
      expect(policy.title.length).toBeGreaterThan(0);
      expect(policy.sections.length).toBeGreaterThan(0);
      for (const section of policy.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.blocks.length).toBeGreaterThan(0);
      }
    }
  });
});
