// ============================================================
// Types: Report Data Structures
// ============================================================

// ─── SEO Section (ส่งงาน Report) ────────────────────────────
export interface SeoSummary {
  deposit: number      // ยอดฝาก
  withdraw: number     // ยอดถอน
  bonus: number        // ยอดโบนัส
  activeMember: number // สมาชิกใช้งาน ฝาก-ถอน
}

export interface LineEntry {
  lineAt: string       // @ucompanyv1 etc.
  register: number     // สมัคร
  followUp: number     // ตามสมัคร
  talk: string | number // ทัก — might be "เช็กใน Dropbox" → "Coming Soon"
  waitTransfer?: number
  noAccount?: number
  scammer?: number
  creditFree?: number
  promotion?: number
  foreign?: number
  advertise?: number
  other?: number
}

export interface SeoSection {
  title: string
  summary: SeoSummary
  lines: LineEntry[]
  autoMember: number   // Auto
  totalNewUser: number // รวม
}

// ─── MKT Section (ส่งงาน Report) ────────────────────────────
export interface MKTRow {
  agent: string         // Agent label
  deposit: number       // ยอดฝากรวม
  firstDeposit: number  // ยอดฝากแรก (New User)
  withdraw: number      // ยอดถอน
  bonus: number         // ยอดโบนัส
  activeMember: number  // สมาชิกใช้งาน
  autoApprove: number   // Auto (Approve)
  totalRegister: number // สมัครรวม
}

export interface MKTSummaryStats {
  totalRegister: number        // ยอดรวมสมัครรวม
  webRegister: number          // สมัครรวม (web)
  approveCount: number         // สมัครหน้าเว็บ
  rejectCount: number          // ยกเลิก
  manualCount: number          // สมัคร Manual
  diff: number                 // ยอดรวม - ยกเลิก
}

// ─── Send Job Report (Tab 1) ─────────────────────────────────
export interface SendJobReport {
  reportDate: string
  seoE: SeoSection
  seoPPT: SeoSection
  seoINK: SeoSection
  seoMOU: SeoSection
  seoSD: SeoSection
  mktRows: MKTRow[]
  mktStats: MKTSummaryStats
}

// ─── Active Report (Tab 2) ──────────────────────────────────
export interface ActiveDailyRow {
  agent: string         // Agent name
  newUser: number       // New User (from Daily)
  activeDeposit: number // User ฝากถอน (from Active)
  activeBet: number     // User เดิมพัน (from Win-Lose Agent)
  betAmount: number     // ยอดเดิมพัน (Valid AMT)
  profit: number        // Profit (Win AMT + Com AMT)
}

export interface AllSummaryRow {
  label: string
  newUser: number
  activeDeposit: number
  userMovement: string | number
  activeBet: number
}

export interface UCompanyRow {
  name: string          // ชื่อ (E - เกียร์ โก etc.)
  activeBet: number     // User เดิมพัน
  activeNew: number     // ACTIVE (NEW USER)
  newMember: number     // สมัครจริง
  betAmount: number     // TurnOver
  profit: number        // ผลต่าง
}

export interface MKTBettingRow {
  agent: string         // ZA, ZD, etc.
  newUser: number       // New User
  activeBet: number     // User เดิมพัน
}

export interface MKTDetailRow {
  name: string          // GM โกพล (ZA) etc.
  activeBet: number
  activeNew: number
  newMember: number
  betAmount: number
  profit: number
}

export interface ActiveReport {
  reportDate: string
  // Left table: ACTIVE รายวัน
  activeDailyRows: ActiveDailyRow[]
  // Right table: ALL summary
  allSummary: AllSummaryRow
  // UCOMPANY section
  ucompanyRows: UCompanyRow[]
  ucompanyTotal: UCompanyRow
  // MKT Betting table (bottom left)
  mktBettingRows: MKTBettingRow[]
  // MKT Detail table (bottom right)
  mktDetailRows: MKTDetailRow[]
  mktDetailTotal: UCompanyRow
  grandTotal: UCompanyRow
}

// ─── Combined Dashboard Data ─────────────────────────────────
export interface DashboardData {
  sendJobReport: SendJobReport
  activeReport: ActiveReport
  reportDate: string
}
