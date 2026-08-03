// ============================================================
// Excel Parser — reads uploaded .xlsx file into typed SheetRow[]
// ============================================================
import * as XLSX from 'xlsx'
import { ParsedExcelData, REQUIRED_SHEETS, SheetRow } from '@/types/upload'

function sheetToRows(ws: XLSX.WorkSheet): SheetRow[] {
  const raw = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, {
    header: 1,
    defval: null,
    blankrows: false,
  }) as (string | number | null)[][]

  if (raw.length === 0) return []

  // First row is headers
  const headers = raw[0].map((h, i) =>
    h != null && String(h).trim() !== '' ? String(h).trim() : `col_${i}`
  )

  return raw.slice(1)
    .filter(row => row.some(v => v != null && v !== ''))
    .map(row => {
      const obj: SheetRow = {}
      headers.forEach((h, i) => {
        obj[h] = row[i] ?? null
      })
      return obj
    })
}

function sheetToRowsByColIndex(ws: XLSX.WorkSheet): SheetRow[] {
  const raw = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, {
    header: 1,
    defval: null,
    blankrows: false,
  }) as (string | number | null)[][]

  if (raw.length === 0) return []

  // Map by column letters A, B, C...
  const colName = (i: number) => {
    let s = ''
    let n = i
    do {
      s = String.fromCharCode(65 + (n % 26)) + s
      n = Math.floor(n / 26) - 1
    } while (n >= 0)
    return s
  }

  return raw.slice(1)
    .filter(row => row.some(v => v != null && v !== ''))
    .map(row => {
      const obj: SheetRow = {}
      row.forEach((v, i) => {
        obj[colName(i)] = v
      })
      return obj
    })
}

export function parseExcelBuffer(buffer: ArrayBuffer): ParsedExcelData {
  const wb = XLSX.read(buffer, { type: 'array', cellFormula: false })

  // Validate all required sheets exist
  const missing = REQUIRED_SHEETS.filter(s => !wb.SheetNames.includes(s))
  if (missing.length > 0) {
    throw new Error(`ไม่พบ Sheet: ${missing.join(', ')}`)
  }

  // Parse each sheet by column index (A, B, C...) for reliable access
  const daily = sheetToRowsByColIndex(wb.Sheets['Daily'])
  const active = sheetToRowsByColIndex(wb.Sheets['Active'])
  const overview = sheetToRowsByColIndex(wb.Sheets['Overview'])
  const member = sheetToRowsByColIndex(wb.Sheets['Member'])
  const winLoseAgent = sheetToRowsByColIndex(wb.Sheets['Win-Lose Agent'])

  return { daily, active, overview, member, winLoseAgent }
}

export function validateSheets(buffer: ArrayBuffer): { valid: boolean; missing: string[] } {
  const wb = XLSX.read(buffer, { type: 'array', cellFormula: false })
  const missing = REQUIRED_SHEETS.filter(s => !wb.SheetNames.includes(s))
  return { valid: missing.length === 0, missing }
}
