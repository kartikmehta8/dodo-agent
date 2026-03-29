/**
 * Pad a cell value to a fixed width.
 *
 * @param {unknown} value
 * @param {number} width
 * @returns {string}
 */
function padCell(value, width) {
  return String(value ?? "").padEnd(width, " ");
}

/**
 * Render rows as a plain terminal table.
 *
 * @param {{ key: string, label: string }[]} columns
 * @param {Record<string, unknown>[]} rows
 * @returns {string}
 */
function renderTable(columns, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return "";
  }

  const widths = columns.map((column) => {
    const rowWidths = rows.map((row) => String(row[column.key] ?? "").length);
    return Math.max(column.label.length, ...rowWidths);
  });

  const header = columns.map((column, index) => padCell(column.label, widths[index])).join(" | ");
  const divider = widths.map((width) => "-".repeat(width)).join("-|-");
  const body = rows.map((row) =>
    columns.map((column, index) => padCell(row[column.key], widths[index])).join(" | ")
  );

  return [header, divider, ...body].join("\n");
}

export { renderTable };
