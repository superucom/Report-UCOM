// ============================================================
// Types: Upload & Excel Parsing
// ============================================================

export interface SheetRow {
  [colName: string]: string | number | boolean | null | undefined
}

// Raw parsed sheet data
export interface ParsedExcelData {
  daily: SheetRow[]         // Sheet: Daily — Col A=Name, C=AG, H=FirstDeposit, I=TotalDeposit, J=TotalWithdraw
  active: SheetRow[]        // Sheet: Active — Col A=Agent, B=Active count
  overview: SheetRow[]      // Sheet: Overview — Col A=AgentName, B=Deposit, C=Withdraw, F=Bonus
  member: SheetRow[]        // Sheet: Member — Col G=Agent, I=Result (Approve/Reject)
  winLoseAgent: SheetRow[]  // Sheet: Win-Lose Agent — Col B=AgentName, C=TotalUser, F=ValidAMT, G=WinAMT, H=ComAMT
}

export const REQUIRED_SHEETS = ['Daily', 'Active', 'Overview', 'Member', 'Win-Lose Agent'] as const
export type RequiredSheet = typeof REQUIRED_SHEETS[number]

export interface UploadResult {
  success: boolean
  reportDate?: string
  message?: string
  error?: string
}

export interface UploadState {
  status: 'idle' | 'reading' | 'calculating' | 'saving' | 'done' | 'error'
  progress: number
  message: string
  error?: string
}
