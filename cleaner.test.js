import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, clean, toCsv } from "./cleaner.js";

test("parses quotes, commas and line breaks inside cells", () => {
  assert.deepEqual(parseCsv('a,b\r\n"x, y","say ""hi""\nthere"'), [
    ["a", "b"],
    ["x, y", 'say "hi"\nthere'],
  ]);
});

test("keeps an empty last cell", () => {
  assert.deepEqual(parseCsv("a,b\n1,"), [["a", "b"], ["1", ""]]);
});

test("removes duplicates and empty rows, and tidies spaces", () => {
  const { rows, report } = clean([["n", "v"], [" a ", "1"], ["a", "1"], ["", " "]]);
  assert.deepEqual(rows, [["n", "v"], ["a", "1"]]);
  assert.equal(report.duplicates, 1);
  assert.equal(report.emptyRows, 1);
});

test("fills blanks and pads short rows", () => {
  const { rows, report } = clean([["a", "b", "c"], ["1"]], { fill: "n/a" });
  assert.deepEqual(rows[1], ["1", "n/a", "n/a"]);
  assert.equal(report.filled, 2);
});

test("options can be turned off", () => {
  const input = [["a"], [" x "], [" x "], [""]];
  const off = { trim: false, dropEmpty: false, dropDuplicates: false };
  assert.deepEqual(clean(input, off).rows, input);
});

test("exported CSV reads back the same", () => {
  const rows = [["a", "b"], ['x "y"', "1,2"], ["line\nbreak", ""]];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});
