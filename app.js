import { parseCsv, clean, toCsv } from "./cleaner.js";

const PREVIEW_ROWS = 50;
const SAMPLE = `Name,Village,Crop,Acres
 Achieng ,Kisumu,Maize,2
Otieno,Siaya,,1.5
Otieno,Siaya,,1.5
,,,
Wanjiru,Nakuru,  Beans,3`;

const $ = (id) => document.getElementById(id);
let source = [];
let cleaned = [];
let fileName = "sample.csv";

function readOptions() {
  return {
    trim: $("trim").checked,
    dropEmpty: $("empty").checked,
    dropDuplicates: $("duplicates").checked,
    fill: $("fill").value,
  };
}

// textContent is used throughout, so HTML inside a CSV is shown as text and never runs.
function drawTable(rows) {
  const table = $("table");
  table.replaceChildren();
  rows.slice(0, PREVIEW_ROWS + 1).forEach((row, index) => {
    const tr = table.insertRow();
    row.forEach((value) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      cell.textContent = value;
      tr.append(cell);
    });
  });
}

function update() {
  const { rows, report } = clean(source, readOptions());
  cleaned = rows;
  drawTable(rows);
  const total = Math.max(rows.length - 1, 0);
  $("summary").textContent =
    `${total} rows kept. ${report.duplicates} duplicates and ${report.emptyRows} empty rows removed, ` +
    `${report.trimmed} cells tidied, ${report.filled} blanks filled.` +
    (total > PREVIEW_ROWS ? ` Showing the first ${PREVIEW_ROWS}.` : "");
  $("download").disabled = rows.length === 0;
}

function load(text, name) {
  source = parseCsv(text);
  fileName = name;
  $("name").textContent = name;
  update();
}

$("file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (file) load(await file.text(), file.name);
});

$("options").addEventListener("input", update);

$("download").addEventListener("click", () => {
  const blob = new Blob(["\uFEFF" + toCsv(cleaned)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName.replace(/\.csv$/i, "") + "-clean.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

load(SAMPLE, "sample.csv");
