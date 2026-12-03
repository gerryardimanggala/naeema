import { test } from "node:test";
import assert from "node:assert/strict";
import { shortCode, variantSku } from "../src/lib/sku";

test("kode warna: warna berawalan sama tidak bentrok", () => {
  assert.equal(shortCode("Hitam"), "HITA");
  assert.equal(shortCode("Soft Pink"), "SPIN");
  assert.equal(shortCode("Soft Blue"), "SBLU");
  assert.equal(shortCode("Dusty Pink"), "DPIN");
  assert.equal(shortCode("Broken White"), "BWHI");
  assert.equal(shortCode(""), "");
});

test("SKU varian unik: akhiran angka kalau tetap sama", () => {
  const used = new Set(["PSC-HITA"]);
  assert.equal(variantSku("psc", "Soft Pink", "M", used), "PSC-SPIN-M");
  assert.equal(variantSku("PSC", "Soft Blue", "M", used), "PSC-SBLU-M");
  assert.equal(variantSku("PSC", "Hitam", "", used), "PSC-HITA-2");
  assert.equal(variantSku("PSC", "Soft Pinky", "M", used), "PSC-SPIN-M-2");
  assert.equal(variantSku("PSC", "", "All size", used), "PSC-ALLSIZE");
});
