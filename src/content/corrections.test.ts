import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contact, projects, skillGroups } from "./site";

const emDash = String.fromCharCode(0x2014);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("portfolio corrections", () => {
  it("uses the corrected LinkedIn profile", () => {
    expect(contact.linkedin).toBe("https://www.linkedin.com/in/amine-mabroukk/");
    expect(contact.linkedinLabel).toBe("linkedin.com/in/amine-mabroukk");
  });

  it("never lists HeroUI or Upstash Redis", () => {
    const content = JSON.stringify({ skillGroups, projects });
    expect(content).not.toMatch(new RegExp("Hero" + "UI", "i"));
    expect(content).not.toMatch(new RegExp("Upstash" + " Redis", "i"));
  });

  it("uses no em dash anywhere in the app source", () => {
    const offenders = walk("src").filter((file) =>
      readFileSync(file, "utf8").includes(emDash)
    );
    expect(offenders).toEqual([]);
  });
});
