export function toCsv(rows: Array<Record<string, string | number | null | undefined>>) {
  if (!rows.length) {
    return "";
  }

  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];

  rows.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header];
      if (value === null || value === undefined) {
        return "";
      }

      const text = String(value).replace(/"/g, '""');
      return `"${text}"`;
    });
    lines.push(values.join(","));
  });

  return lines.join("\n");
}
