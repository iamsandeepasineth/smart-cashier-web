import { describe, expect, it } from "vitest";
import { LANGUAGES, MESSAGES, format, translate } from "./index";

type Leaf = { path: string; value: unknown };

function leaves(node: unknown, path = ""): Leaf[] {
  if (node && typeof node === "object" && !Array.isArray(node)) {
    return Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  if (Array.isArray(node)) return [{ path: `${path}[${node.length}]`, value: node }, ...node.flatMap((v, i) => leaves(v, `${path}.${i}`))];
  return [{ path, value: node }];
}

const placeholders = (s: unknown) => (typeof s === "string" ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : []);

describe("language files", () => {
  const en = leaves(MESSAGES.en);

  for (const lang of LANGUAGES.filter((l) => l !== "en")) {
    const other = new Map(leaves(MESSAGES[lang]).map((l) => [l.path, l.value]));

    it(`${lang}.json has exactly the keys en.json has`, () => {
      expect([...other.keys()].sort()).toEqual(en.map((l) => l.path).sort());
    });

    it(`${lang}.json has no empty text and keeps every {placeholder}`, () => {
      for (const { path, value } of en) {
        if (typeof value !== "string") continue;
        const v = other.get(path);
        expect(typeof v === "string" && v.trim().length > 0 || value.trim().length === 0, path).toBe(true);
        expect(placeholders(v), path).toEqual(placeholders(value));
      }
    });
  }
});

describe("translate", () => {
  it("fills placeholders", () => {
    expect(format("{count} left", { count: 3 })).toBe("3 left");
    expect(translate("en", "hero.left", { count: 3 })).toBe("3 left");
    const si = translate("si", "hero.left", { count: 3 });
    expect(si).toContain("3");
    expect(si).not.toContain("{count}");
  });
});
