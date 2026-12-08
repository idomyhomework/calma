import { describe, it, expect } from "vitest";
import ru from "./locales/ru.json";
import en from "./locales/en.json";
import es from "./locales/es.json";

const locales = { ru, en, es };

function keysOf(tree: unknown, prefix = ""): string[] {
  if (typeof tree !== "object" || tree === null) return [prefix];
  return Object.entries(tree).flatMap(([key, value]) =>
    keysOf(value, prefix ? `${prefix}.${key}` : key),
  );
}

const allKeys = [
  ...new Set(Object.values(locales).flatMap((locale) => keysOf(locale))),
].sort();

describe("Translations", () => {
  it.each(Object.entries(locales))("%s has every key", (_name, locale) => {
    expect(keysOf(locale).sort()).toEqual(allKeys);
  });
});
