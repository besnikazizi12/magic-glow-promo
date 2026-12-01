import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Check the shared menu data without loading browser-only image imports.
const source = readFileSync(new URL("./MagicFoodPromo.tsx", import.meta.url), "utf8");
const menuData = source.split("const MENU = [")[1]?.split("const PHONE_NUMBER")[0] ?? "";
const items = [...menuData.matchAll(/name: \{ SQ: "([^"]+)"[^\n]+?price: "([^"]+)"/g)];
const prices = new Map(items.map((match) => [match[1], match[2]]));

describe("Prices from the updated owner menu photo", () => {
  const updatedPrices = [
    ["Hamburger", "150"],
    ["Cheeseburger", "180"],
    ["Hamburger shtëpie", "210"],
    ["Magic Burger", "230"],
    ["Qebap", "250/300"],
    ["Pljeskavic Sharri", "280"],
    ["Tost", "120"],
    ["Tost Përshut", "160"],
    ["Magic Tost", "180"],
  ];

  for (const [name, price] of updatedPrices) {
    test(`${name} costs ${price} den in the shared multilingual menu`, () => {
      expect(prices.get(name)).toBe(price);
    });
  }

  test("Qebap no longer carries the obsolete 30 den portion surcharge", () => {
    const qebap = menuData.split("\n").find((line) => line.includes('SQ: "Qebap"'));
    expect(qebap).toBeDefined();
    expect(qebap).not.toContain("+30");
  });

  test("Qofte shtëpie priced at 330 den is removed from the shared menu", () => {
    expect(prices.size).toBeGreaterThan(0);
    expect(prices.has("Qofte shtëpie")).toBe(false);
    expect([...prices.values()]).not.toContain("330");
  });
});