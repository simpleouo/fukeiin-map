import zh from "./zh.json";

// Languages whose pages are generated. Add "ja" / "en" here once their text files exist.
export const LANGS = ["zh"] as const;
// Languages shown in the switcher (not-yet-available ones are greyed out).
export const ALL_LANGS = ["zh", "ja", "en"] as const;
export type Lang = (typeof ALL_LANGS)[number];

const TEXT: Partial<Record<Lang, typeof zh>> = { zh };
export const LANG_LABEL: Record<Lang, string> = { zh: "中", ja: "日", en: "EN" };
export const HREFLANG: Record<Lang, string> = { zh: "zh-Hant", ja: "ja", en: "en" };

/** t(lang)("key", { n: 3 }) → text with {n} filled in. Falls back to Chinese. */
export function t(lang: Lang) {
  const dict = (TEXT[lang] ?? zh) as Record<string, string>;
  return (key: keyof typeof zh, vars: Record<string, string | number> = {}) =>
    (dict[key] ?? (zh as Record<string, string>)[key]).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** A place name in the page language: { ja, zh, en } → string. Falls back to Japanese. */
export const nameIn = (lang: Lang, n: { ja: string; zh?: string; en?: string }) => (n as Record<string, string>)[lang] || n.ja;
