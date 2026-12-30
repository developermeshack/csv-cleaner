// CSV parsing, cleaning and export. No DOM code here, so it can be tested in Node.

/** Parse CSV text into an array of rows. Handles quotes, escaped quotes and line breaks in cells. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/** Turn rows back into CSV text, quoting only the cells that need it. */
export function toCsv(rows) {
  const quote = (value) =>
    /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  return rows.map((row) => row.map(quote).join(",")).join("\r\n");
}

const isEmptyRow = (row) => row.every((cell) => cell.trim() === "");

/**
 * Clean a table. The first row is the header and is never removed.
 * Returns the new rows and a count of what changed.
 */
export function clean(rows, options = {}) {
  const { trim = true, dropEmpty = true, dropDuplicates = true, fill = "" } = options;
  const report = { trimmed: 0, emptyRows: 0, duplicates: 0, filled: 0 };
  if (rows.length === 0) return { rows: [], report };

  const width = Math.max(...rows.map((row) => row.length));
  const seen = new Set();
  const result = [];

  rows.forEach((original, index) => {
    let row = [...original, ...Array(width - original.length).fill("")];

    if (trim) {
      row = row.map((cell) => {
        const tidy = cell.trim().replace(/[ \t]+/g, " ");
        if (tidy !== cell) report.trimmed++;
        return tidy;
      });
    }
    if (index === 0) {
      result.push(row);
      return;
    }
    if (dropEmpty && isEmptyRow(row)) {
      report.emptyRows++;
      return;
    }
    const key = JSON.stringify(row);
    if (dropDuplicates && seen.has(key)) {
      report.duplicates++;
      return;
    }
    seen.add(key);
    if (fill !== "") {
      row = row.map((cell) => {
        if (cell.trim() !== "") return cell;
        report.filled++;
        return fill;
      });
    }
    result.push(row);
  });

  return { rows: result, report };
}
