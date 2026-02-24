// app/lib/import/csvAthleteParser.ts

export type CsvAthleteRow = {
  fullName: string
  primaryGoal: string
  sex: string | null
  dominantLimb: string | null
  notes: string | null
}

export type CsvParseResult = {
  rows: CsvAthleteRow[]
  errors: string[]
}

export function parseAthleteCsv(text: string): CsvParseResult {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    return { rows: [], errors: ['CSV has no data rows'] }
  }

  const headers = lines[0]
    .split(',')
    .map(h => h.trim())

  const index = (name: string) =>
    headers.findIndex(
      h => h.toLowerCase() === name.toLowerCase()
    )

  const rows: CsvAthleteRow[] = []
  const errors: string[] = []

  lines.slice(1).forEach((line, i) => {
    const values = line.split(',').map(v => v.trim())

    const fullName = values[index('fullName')]
    const primaryGoal = values[index('primaryGoal')]

    if (!fullName || !primaryGoal) {
      errors.push(
        `Row ${i + 2}: fullName and primaryGoal are required`
      )
      return
    }

    rows.push({
      fullName,
      primaryGoal,
      sex: values[index('sex')] || null,
      dominantLimb: values[index('dominantLimb')] || null,
      notes: values[index('notes')] || null,
    })
  })

  return { rows, errors }
}
