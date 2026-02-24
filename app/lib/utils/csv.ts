// app/lib/utils/csv.ts

export function parseCSV(text: string) {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim())

  return lines.slice(1).map(row => {
    const values = row.split(',').map(v => v.trim())

    const record: Record<string, string | null> = {}
    headers.forEach((h, i) => {
      record[h] = values[i] ?? null
    })

    return record
  })
}
