import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Book } from "../src/domain/Book.ts";
import { Router } from "../src/lib/Router.ts";
import type { BookData, TopicData } from "../src/domain/types.ts";

const meta: BookData = JSON.parse(readFileSync("content/book.json", "utf8"));
const topics: TopicData[] = readdirSync("content/topics").map((f) => JSON.parse(readFileSync(`content/topics/${f}`, "utf8")));
const book = new Book(meta, topics);

test("every topic has four pages and the book adds a title leaf and one opener per part", () => {
  assert.ok(book.topics.every((t) => t.pageCount === 4));
  assert.equal(book.pageCount, 1 + book.parts.length + book.topics.length * 4);
});

test("topics sort by number, with 11A before 11B", () => {
  const nums = book.topics.map((t) => t.sortKey);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
  const labels = book.topics.map((t) => t.number + t.suffix);
  assert.ok(labels.indexOf("11A") < labels.indexOf("11B"));
});

test("page keys are stable, unique and round-trip", () => {
  const keys = new Set(book.pages.map((p) => p.key));
  assert.equal(keys.size, book.pageCount);
  for (const p of book.pages) assert.equal(book.page(p.key), p);
});

test("a topic outside every part range is rejected", () => {
  assert.throws(() => new Book({ ...meta, parts: [{ id: "x", titleFa: "x", titleEn: "x", from: 1, to: 2 }] }, topics), /outside every part/);
});

test("adding a topic only inserts pages; existing keys stay valid", () => {
  const extra: TopicData = { ...topics[0], slug: "new-topic", number: 130, suffix: "" };
  const bigger = new Book(meta, [...topics, extra]);
  assert.equal(bigger.pageCount, book.pageCount + 4);
  for (const p of book.pages) assert.ok(bigger.page(p.key));
});

test("search finds Persian and English titles", () => {
  const hits = (q: string) => book.topics.filter((t) => t.matches(q)).map((t) => t.id);
  assert.ok(hits("prisoner").length >= 1);
  assert.ok(hits("زندانی").length >= 1);
  assert.equal(hits("").length, book.topics.length);
});

test("router keys map to URLs and back", () => {
  assert.equal(Router.pathFromKey("prisoners-dilemma:2"), "prisoners-dilemma/2");
  assert.deepEqual(Router.parse("#/read/prisoners-dilemma/2"), { name: "read", key: "prisoners-dilemma:2" });
  assert.deepEqual(Router.parse("#/"), { name: "library" });
});
