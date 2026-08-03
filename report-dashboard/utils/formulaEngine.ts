// ============================================================
// TypeScript Formula Engine
// Implements all Excel formulas from ส่งงาน Report & Active Report
// ============================================================

export interface RowData {
  [key: string]: string | number | boolean | null | undefined
}

// ----------------------------------------------------------------
// Pattern Matching (Excel wildcard * to regex)
// ----------------------------------------------------------------
export function patternMatch(value: string | null | undefined, pattern: string): boolean {
  if (value == null) return false
  const str = String(value).toLowerCase().trim()
  const p = pattern.toLowerCase().trim()

  if (p.endsWith('*')) {
    // prefix match: "ufac1sg*" => startsWith "ufac1sg"
    return str.startsWith(p.slice(0, -1))
  } else if (p.startsWith('*')) {
    return str.endsWith(p.slice(1))
  } else if (p.includes('*')) {
    const regex = new RegExp('^' + p.split('*').map(escapeRegex).join('.*') + '$')
    return regex.test(str)
  } else {
    // exact match (case-insensitive)
    return str === p
  }
}

function escapeRegex(s: string): string {
  return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
}

// ----------------------------------------------------------------
// SEARCH — Excel ISNUMBER(SEARCH(needle, haystack))
// Returns true if haystack contains needle (case-insensitive)
// ----------------------------------------------------------------
export function excelSearch(needle: string, haystack: string | null | undefined): boolean {
  if (haystack == null) return false
  return String(haystack).toLowerCase().includes(needle.toLowerCase())
}

// ----------------------------------------------------------------
// SUMIFS — Excel SUMIFS(sumRange, criteriaRange, criteria)
// Supports multiple criteria (AND logic)
// ----------------------------------------------------------------
export function sumifs(
  rows: RowData[],
  sumCol: string,
  ...criteriaPairs: [string, string][]
): number {
  let total = 0
  for (const row of rows) {
    const matches = criteriaPairs.every(([col, pattern]) =>
      patternMatch(row[col] as string, pattern)
    )
    if (matches) {
      const v = Number(row[sumCol] ?? 0)
      if (!isNaN(v)) total += v
    }
  }
  return total
}

// ----------------------------------------------------------------
// SUMPRODUCT + ISNUMBER + SEARCH
// Excel: SUMPRODUCT(--(ISNUMBER(SEARCH(p1,col)) + ISNUMBER(SEARCH(p2,col)) + ...))
// Counts rows where at least one pattern matches (OR logic), with deduplication
// When used with --, it treats each row as 1 if any pattern matches
// ----------------------------------------------------------------
export function sumproductSearch(
  rows: RowData[],
  col: string,
  patterns: string[],
  mode: 'or-count' | 'any-match' = 'or-count'
): number {
  let count = 0
  for (const row of rows) {
    const val = row[col] as string
    if (!val) continue
    const anyMatch = patterns.some(p => excelSearch(p.replace('*', ''), val))
    if (anyMatch) count++
  }
  return count
}

// ----------------------------------------------------------------
// SUMPRODUCT with exact wildcard pattern (single pattern)
// Excel: SUMPRODUCT((ISNUMBER(SEARCH("ufac1st*", Daily!C:C))))
// ----------------------------------------------------------------
export function sumproductSingleSearch(rows: RowData[], col: string, pattern: string): number {
  let count = 0
  for (const row of rows) {
    const val = row[col] as string
    if (!val) continue
    const needle = pattern.replace('*', '')
    if (excelSearch(needle, val)) count++
  }
  return count
}

// ----------------------------------------------------------------
// SUMPRODUCT with APPROVE condition
// Excel: SUMPRODUCT((I:I="Approve") * (ISNUMBER(SEARCH("ufac1sg", G:G))))
// ----------------------------------------------------------------
export function sumproductApprove(
  rows: RowData[],
  agentCol: string,
  agentPattern: string,
  resultCol: string,
  resultValue = 'Approve'
): number {
  let count = 0
  for (const row of rows) {
    const resultMatch = String(row[resultCol] ?? '').toLowerCase() === resultValue.toLowerCase()
    const agentMatch = excelSearch(agentPattern.replace('*', ''), row[agentCol] as string)
    if (resultMatch && agentMatch) count++
  }
  return count
}

// ----------------------------------------------------------------
// SUMPRODUCT with APPROVE + multiple agent patterns (OR)
// Excel: SUMPRODUCT((I="Approve") * (ISNUMBER(SEARCH("ufac1sg",G)) + ISNUMBER(SEARCH("ufac1hoa",G)) + ...))
// ----------------------------------------------------------------
export function sumproductApproveMulti(
  rows: RowData[],
  agentCol: string,
  agentPatterns: string[],
  resultCol: string,
  resultValue = 'Approve'
): number {
  let count = 0
  for (const row of rows) {
    const resultMatch = String(row[resultCol] ?? '').toLowerCase() === resultValue.toLowerCase()
    if (!resultMatch) continue
    const agentVal = row[agentCol] as string
    const agentMatch = agentPatterns.some(p => excelSearch(p.replace('*', ''), agentVal))
    if (agentMatch) count++
  }
  return count
}

// ----------------------------------------------------------------
// COUNTA — count non-empty cells in a column
// ----------------------------------------------------------------
export function counta(rows: RowData[], col: string, startIdx = 0, endIdx?: number): number {
  const slice = endIdx != null ? rows.slice(startIdx, endIdx) : rows.slice(startIdx)
  return slice.filter(r => r[col] != null && r[col] !== '').length
}

// ----------------------------------------------------------------
// COUNTIF — count rows matching exact value or pattern
// ----------------------------------------------------------------
export function countif(rows: RowData[], col: string, value: string): number {
  const v = value.toLowerCase()
  return rows.filter(r => String(r[col] ?? '').toLowerCase() === v).length
}

// ----------------------------------------------------------------
// SUM — sum a numeric column
// ----------------------------------------------------------------
export function sumCol(rows: RowData[], col: string, startIdx = 0, endIdx?: number): number {
  const slice = endIdx != null ? rows.slice(startIdx, endIdx) : rows.slice(startIdx)
  return slice.reduce((acc, r) => {
    const v = Number(r[col] ?? 0)
    return acc + (isNaN(v) ? 0 : v)
  }, 0)
}

// ----------------------------------------------------------------
// Helper: sum multiple SUMIFS results (SEO E has 3 prefixes)
// ----------------------------------------------------------------
export function sumifsMult(
  rows: RowData[],
  sumCol: string,
  criteriaCol: string,
  patterns: string[]
): number {
  return patterns.reduce((acc, p) => acc + sumifs(rows, sumCol, [criteriaCol, p]), 0)
}
