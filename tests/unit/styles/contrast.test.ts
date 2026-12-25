import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const WCAG_AA_TEXT = 4.5;
const css = readFileSync("src/app/globals.css", "utf8");

function token(name: string): string {
  const value = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
  if (!value) throw new Error(`Цветовой токен --${name} не найден`);
  return value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const [dark, light] = [luminance(first), luminance(second)].sort(
    (a, b) => a - b,
  );
  return (light + 0.05) / (dark + 0.05);
}

const WCAG_AA_CONTROL = 3;

test.each([
  ["foreground", "background"],
  ["muted", "background"],
  ["primary", "background"],
  ["danger", "background"],
  ["background", "primary"],
  ["foreground", "surface"],
  ["muted", "surface"],
  ["muted", "tint"],
  ["foreground", "canvas"],
  ["muted", "canvas"],
  ["primary", "canvas"],
  ["danger", "canvas"],
  ["foreground", "accent"],
  ["accent", "primary-deep"],
  ["on-deep", "primary-deep"],
  ["foreground", "crate-tomato"],
  ["foreground", "crate-berry"],
  ["foreground", "crate-wheat"],
  ["foreground", "crate-nut"],
  ["foreground", "crate-honey"],
  ["foreground", "crate-other"],
  ["primary-deep", "tint"],
])("текст %s читается на фоне %s", (text, background) => {
  expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(
    WCAG_AA_TEXT,
  );
});

test("граница поля ввода заметна на фоне страницы", () => {
  expect(
    contrast(token("border-strong"), token("background")),
  ).toBeGreaterThanOrEqual(WCAG_AA_CONTROL);
});
