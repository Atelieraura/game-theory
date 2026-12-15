import test from "node:test";
import assert from "node:assert/strict";
import { FaText } from "../src/lib/numerals.ts";

test("Persian digits", () => assert.equal(FaText.digits(2026), "۲۰۲۶"));
test("topic labels keep A/B variants readable", () => {
  assert.equal(FaText.topicLabel(27, ""), "۲۷");
  assert.equal(FaText.topicLabel(11, "A"), "۱۱ الف");
  assert.equal(FaText.topicLabel(11, "B"), "۱۱ ب");
});
test("search normalisation unifies Arabic and Persian letterforms and digits", () => {
  assert.equal(FaText.normalize("كتاب يك"), FaText.normalize("کتاب یک"));
  assert.equal(FaText.normalize("٢٧"), FaText.normalize("۲۷"));
  assert.equal(FaText.normalize("بازی‌ها"), "بازی ها");
});
