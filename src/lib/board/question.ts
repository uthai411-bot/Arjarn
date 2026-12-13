// A question as plain text for the teacher check (stem, table, options, figure description).

interface Q {
  stem: string;
  table?: { header: string[]; rows: string[][] };
  figureAlt?: string;
  options?: string[];
}

export function questionText(q: Q, labels: readonly string[] = ["A", "B", "C", "D", "E"], passage?: string): string {
  const out: string[] = [];
  if (passage) out.push(`Passage: ${passage.slice(0, 600)}`);
  out.push(q.stem);
  if (q.table) out.push([q.table.header, ...q.table.rows].map((r) => r.join(" | ")).join("\n"));
  if (q.figureAlt) out.push(`(Figure: ${q.figureAlt})`);
  if (q.options) out.push(q.options.map((o, i) => `${labels[i] ?? i + 1}. ${o}`).join("\n"));
  return out.join("\n").slice(0, 1500);
}
