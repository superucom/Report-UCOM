// ============================================================
// Report Calculator
// Orchestrates all formula calls to produce typed report data
// All values computed from raw Excel rows — NO pre-computed values
//
// Column Map (from Excel analysis):
// Daily:          A=Name, B=Source, C=AG(agent), D=Team, E=Channel, F=Shift, G=CreatedBy, H=FirstDeposit, I=TotalDeposit, J=TotalWithdraw
// Active:         A=Agent, B=ActiveCount
// Overview:       A=AgentName, B=Deposit, C=Withdraw, D=TransIn, E=TransOut, F=Bonus
// Member:         A=Time, B=FirstName, ..., G=Agent, H=Source, I=Result, ...
// Win-Lose Agent: A=#, B=AgentName, C=TotalUser, D=TotalRec, E=BetAMT, F=ValidAMT, G=WinAMT, H=ComAMT
// ============================================================

import {
  sumifs,
  sumifsMult,
  sumproductSearch,
  sumproductSingleSearch,
  sumproductApprove,
  sumproductApproveMulti,
  counta,
  countif,
  sumCol,
} from './formulaEngine'
import type { SheetRow } from '@/types/upload'
import type {
  SendJobReport,
  ActiveReport,
  DashboardData,
  SeoSection,
  MKTRow,
  MKTSummaryStats,
  ActiveDailyRow,
  AllSummaryRow,
  UCompanyRow,
  MKTBettingRow,
  MKTDetailRow,
} from '@/types/report'

// ─────────────────────────────────────────────────────────────
// SEO Section helper
// ─────────────────────────────────────────────────────────────
function calcSeoSection(
  title: string,
  overviewPrefixes: string[],
  activePrefixes: string[],
  dailySearchPatterns: string[],
  memberApprovePattern: string,
  memberApproveMulti: boolean,
  lineAt: string,
  data: { daily: SheetRow[]; active: SheetRow[]; overview: SheetRow[]; member: SheetRow[] },
  memberAutoKey: string // Q col label from Member sheet (pre-calculated)
): SeoSection {
  const { daily, active, overview, member } = data

  const deposit = sumifsMult(overview, 'B', 'A', overviewPrefixes)
  const withdraw = sumifsMult(overview, 'C', 'A', overviewPrefixes)
  const bonus = sumifsMult(overview, 'F', 'A', overviewPrefixes)
  const activeMember = sumifsMult(active, 'B', 'A', activePrefixes)

  // New user count from Daily (SUMPRODUCT + SEARCH)
  const totalNewUser = memberApproveMulti
    ? sumproductSearch(daily, 'C', dailySearchPatterns)
    : sumproductSingleSearch(daily, 'C', dailySearchPatterns[0])

  // Auto member (Approve in Member sheet)
  const autoMember = memberApproveMulti
    ? sumproductApproveMulti(member, 'G', dailySearchPatterns, 'I', 'Approve')
    : sumproductApprove(member, 'G', dailySearchPatterns[0], 'I', 'Approve')

  return {
    title,
    summary: { deposit, withdraw, bonus, activeMember },
    lines: [
      {
        lineAt,
        register: 0,  // From IMPORTRANGE (external) — stored in extra_json
        followUp: 0,
        talk: 'Coming Soon',  // "เช็กใน Dropbox" → "Coming Soon"
      }
    ],
    autoMember,
    totalNewUser,
  }
}

// ─────────────────────────────────────────────────────────────
// MKT Agent Row helper
// ─────────────────────────────────────────────────────────────
function calcMKTRow(
  agent: string,
  prefix: string,
  data: { daily: SheetRow[]; active: SheetRow[]; overview: SheetRow[]; member: SheetRow[] }
): MKTRow {
  const { daily, active, overview, member } = data

  return {
    agent,
    deposit: sumifs(overview, 'B', ['A', prefix]),
    firstDeposit: sumifs(daily, 'H', ['C', prefix]),
    withdraw: sumifs(overview, 'C', ['A', prefix]),
    bonus: sumifs(overview, 'F', ['A', prefix]),
    activeMember: sumifs(active, 'B', ['A', prefix]),
    autoApprove: sumproductApprove(member, 'G', prefix.replace('*', ''), 'I', 'Approve'),
    totalRegister: sumproductSingleSearch(daily, 'C', prefix),
  }
}

// ─────────────────────────────────────────────────────────────
// Main Calculator
// ─────────────────────────────────────────────────────────────
export function calculateReports(
  reportDate: string,
  parsed: { daily: SheetRow[]; active: SheetRow[]; overview: SheetRow[]; member: SheetRow[]; winLoseAgent: SheetRow[] }
): DashboardData {
  const { daily, active, overview, member, winLoseAgent: wla } = parsed

  const baseData = { daily, active, overview, member }

  // ──── SEND JOB REPORT ──────────────────────────────────────

  // SEO E: prefixes = ufac1sg*, ufac1mova*, ufac1hoa*
  const seoE: SeoSection = {
    title: 'ส่งงาน SEO E',
    summary: {
      deposit: sumifsMult(overview, 'B', 'A', ['ufac1sg*', 'ufac1mova*', 'ufac1hoa*']),
      withdraw: sumifsMult(overview, 'C', 'A', ['ufac1sg*', 'ufac1mova*', 'ufac1hoa*']),
      bonus: sumifsMult(overview, 'F', 'A', ['ufac1sg*', 'ufac1mova*', 'ufac1hoa*']),
      activeMember: sumifsMult(active, 'B', 'A', ['ufac1sg*', 'ufac1mova*', 'ufac1hoa*']),
    },
    lines: [
      { lineAt: '@ucompanyv1', register: 0, followUp: 0, talk: 'Coming Soon' },
      { lineAt: '@ugroup', register: 0, followUp: 0, talk: '' },
      { lineAt: '@ufagroup', register: 0, followUp: 0, talk: '' },
      { lineAt: '@ufaglobal', register: 0, followUp: 0, talk: '' },
      { lineAt: '@ucbronze', register: 0, followUp: 0, talk: '' },
      { lineAt: '@ugroupmovie', register: 0, followUp: 0, talk: '' },
    ],
    autoMember: sumproductApproveMulti(member, 'G', ['ufac1sg', 'ufac1hoa', 'ufac1mov'], 'I', 'Approve'),
    // SUMPRODUCT(--(ISNUMBER(SEARCH("ufac1sg", C)) + ISNUMBER(SEARCH("ufac1hoa", C)) + ISNUMBER(SEARCH("ufac1mov", C))))
    totalNewUser: sumproductSearch(daily, 'C', ['ufac1sg', 'ufac1hoa', 'ufac1mov']),
  }

  // SEO PP T: prefix = ufac1st*
  const seoPPT: SeoSection = {
    title: 'ส่งงาน SEO PP T',
    summary: {
      deposit: sumifs(overview, 'B', ['A', 'ufac1st*']),
      withdraw: sumifs(overview, 'C', ['A', 'ufac1st*']),
      bonus: sumifs(overview, 'F', ['A', 'ufac1st*']),
      activeMember: sumifs(active, 'B', ['A', 'ufac1st*']),
    },
    lines: [
      { lineAt: '@uppt_v1', register: 0, followUp: 0, talk: 'Coming Soon' },
    ],
    autoMember: sumproductApprove(member, 'G', 'ufac1st', 'I', 'Approve'),
    totalNewUser: sumproductSingleSearch(daily, 'C', 'ufac1st*'),
  }

  // SEO INK (PP): prefix = ufac1pp*
  const seoINK: SeoSection = {
    title: 'ส่งงาน SEO INK',
    summary: {
      deposit: sumifs(overview, 'B', ['A', 'ufac1pp*']),
      withdraw: sumifs(overview, 'C', ['A', 'ufac1pp*']),
      bonus: sumifs(overview, 'F', ['A', 'ufac1pp*']),
      activeMember: sumifs(active, 'B', ['A', 'ufac1pp*']),
    },
    lines: [
      { lineAt: '@groupvip1', register: 0, followUp: 0, talk: 'Coming Soon' },
      { lineAt: '@group.v1', register: 0, followUp: 0, talk: '' },
    ],
    autoMember: sumproductApprove(member, 'G', 'ufac1pp', 'I', 'Approve'),
    totalNewUser: sumproductSingleSearch(daily, 'C', 'ufac1pp*'),
  }

  // SEO MOU: prefix = ufac1mou*
  const seoMOU: SeoSection = {
    title: 'ส่งงาน SEO MOU',
    summary: {
      deposit: sumifs(overview, 'B', ['A', 'ufac1mou*']),
      withdraw: sumifs(overview, 'C', ['A', 'ufac1mou*']),
      bonus: sumifs(overview, 'F', ['A', 'ufac1mou*']),
      activeMember: sumifs(active, 'B', ['A', 'ufac1mou*']),
    },
    lines: [
      { lineAt: '@ucmou', register: 0, followUp: 0, talk: 'Coming Soon' },
    ],
    autoMember: sumproductApprove(member, 'G', 'ufac1mou', 'I', 'Approve'),
    totalNewUser: sumproductSingleSearch(daily, 'C', 'ufac1mou*'),
  }

  // SEO SD: prefix = ufac1sd*
  const seoSD: SeoSection = {
    title: 'ส่งงาน SEO SD',
    summary: {
      deposit: sumifs(overview, 'B', ['A', 'ufac1sd*']),
      withdraw: sumifs(overview, 'C', ['A', 'ufac1sd*']),
      bonus: sumifs(overview, 'F', ['A', 'ufac1sd*']),
      activeMember: sumifs(active, 'B', ['A', 'ufac1sd*']),
    },
    lines: [
      { lineAt: '@ufabetsh', register: 0, followUp: 0, talk: 'Coming Soon' },
      { lineAt: '@u.sh', register: 0, followUp: 0, talk: '' },
      { lineAt: '@ufa.casa', register: 0, followUp: 0, talk: '' },
      { lineAt: '@casa-ads', register: 0, followUp: 0, talk: '' },
    ],
    autoMember: sumproductApprove(member, 'G', 'ufac1sd', 'I', 'Approve'),
    totalNewUser: sumproductSingleSearch(daily, 'C', 'ufac1sd*'),
  }

  // MKT Rows
  const mktAgents = [
    { label: 'MKT.1 / ZA', prefix: 'ufac1za*' },
    { label: 'MKT.1 / ZD', prefix: 'ufac1zd*' },
    { label: 'MKT.2 / ZG', prefix: 'ufac1zg*' },
    { label: 'MKT.3 / ZJ', prefix: 'ufac1zj*' },
    { label: 'MKT.4 / ZM', prefix: 'ufac1zm*' },
    { label: 'MKT.5 / ZP', prefix: 'ufac1zp*' },
    { label: 'MKT.5 / ZS', prefix: 'ufac1zs*' },
    { label: 'PRB1', prefix: 'ufac1prb*' },
    { label: 'PRA1', prefix: 'ufac1pra*' },
    { label: 'HOA1', prefix: 'ufac1hoa*' },
    { label: 'MOVA1', prefix: 'ufac1mova*' },
  ]

  const mktRows: MKTRow[] = mktAgents.map(a => calcMKTRow(a.label, a.prefix, baseData))

  // MKT Summary Stats (K93: COUNTA, L93: COUNTIF Approve, M93: COUNTIF Reject)
  const totalRegisterCount = counta(member, 'I', 0)
  const approveCount = countif(member, 'I', 'Approve')
  const rejectCount = countif(member, 'I', 'Reject')
  const dailyCount = counta(daily, 'A', 0)

  const mktStats: MKTSummaryStats = {
    totalRegister: dailyCount,
    webRegister: totalRegisterCount,
    approveCount,
    rejectCount,
    manualCount: 0,
    diff: dailyCount - approveCount,
  }

  const sendJobReport: SendJobReport = {
    reportDate,
    seoE,
    seoPPT,
    seoINK,
    seoMOU,
    seoSD,
    mktRows,
    mktStats,
  }

  // ──── ACTIVE REPORT ────────────────────────────────────────

  // Left table: ACTIVE รายวัน
  // SEO E
  const seoENewUser = sumproductSearch(daily, 'C', ['ufac1sg', 'ufac1hoa', 'ufac1mov'])
  const seoEActiveDeposit = sumifsMult(active, 'B', 'A', ['ufac1sg*', 'ufac1mova*', 'ufac1hoa*'])
  const seoEActiveBet = sumifsMult(wla, 'C', 'B', ['ufac1sg*', 'ufac1mov*', 'ufac1hoa*']) +
    sumifs(wla, 'C', ['B', 'gpc1sgb*']) + sumifs(wla, 'C', ['B', 'uinfo*'])
  const seoEBetAmt = sumifs(wla, 'F', ['B', 'ufac1sg*']) + sumifs(wla, 'F', ['B', 'ufac1mova1']) + sumifs(wla, 'F', ['B', 'ufac1hoa1'])
  const seoEProfit = sumifsMult(wla, 'G', 'B', ['ufac1sg*', 'ufac1mova1*', 'ufac1hoa1*']) +
    sumifsMult(wla, 'H', 'B', ['ufac1sg*', 'ufac1mova1*', 'ufac1hoa1*'])

  const activeDailyRows: ActiveDailyRow[] = [
    {
      agent: 'SEO E',
      newUser: seoENewUser,
      activeDeposit: seoEActiveDeposit,
      activeBet: seoEActiveBet,
      betAmount: seoEBetAmt,
      profit: seoEProfit,
    },
    {
      agent: 'SEO PP T',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1st*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1st*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1sta*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1st*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1st*']) + sumifs(wla, 'H', ['B', 'ufac1st*']),
    },
    {
      agent: 'SEO PP',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1pp*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1pp*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1pp*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1pp*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1pp*']) + sumifs(wla, 'H', ['B', 'ufac1pp*']),
    },
    {
      agent: 'MOUA1',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1mou*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1mou*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1moua*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1moua*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1moua*']) + sumifs(wla, 'H', ['B', 'ufac1moua*']),
    },
    {
      agent: 'SEO SD',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1sd*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1sd*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1sd*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1sd*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1sd*']) + sumifs(wla, 'H', ['B', 'ufac1sd*']),
    },
    {
      agent: 'PRA1',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1pra*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1pra*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1pra*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1pra*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1pra*']) + sumifs(wla, 'H', ['B', 'ufac1pra*']),
    },
    {
      agent: 'PRB',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1prb*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1prb*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1prb*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1prb*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1prb*']) + sumifs(wla, 'H', ['B', 'ufac1prb*']),
    },
    {
      agent: 'MKT',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1z*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1z*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1z*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1z*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1z*']) + sumifs(wla, 'H', ['B', 'ufac1z*']),
    },
    {
      agent: 'HOA1',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1hoa*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1hoa*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1hoa*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1hoa*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1hoa*']) + sumifs(wla, 'H', ['B', 'ufac1hoa*']),
    },
    {
      agent: 'MOVA1',
      newUser: sumproductSingleSearch(daily, 'C', 'ufac1mov*'),
      activeDeposit: sumifs(active, 'B', ['A', 'ufac1mov*']),
      activeBet: sumifs(wla, 'C', ['B', 'ufac1mova*']),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1mov*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1mova*']) + sumifs(wla, 'H', ['B', 'ufac1mova*']),
    },
  ]

  // Right top: ALL summary row
  const allSummary: AllSummaryRow = {
    label: 'ALL',
    newUser: counta(daily, 'A', 0),
    activeDeposit: sumCol(active, 'B', 0),
    userMovement: '-',
    activeBet: sumCol(wla, 'C', 0),
  }

  // UCOMPANY section (rows 12-19 in Active Report)
  const ucompanyRows: UCompanyRow[] = [
    {
      name: 'E - เกียร์ โก',
      activeBet: seoEActiveBet,
      activeNew: 0, // IMPORTRANGE — manual
      newMember: seoENewUser,
      betAmount: seoEBetAmt,
      profit: seoEProfit,
    },
    {
      name: 'PP T - เทียร์',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1sta*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1st*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1st*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1st*']) + sumifs(wla, 'H', ['B', 'ufac1st*']),
    },
    {
      name: 'SD - PP พี่โจ้-พี่มิ้น',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1pp*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1pp*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1pp*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1pp*']) + sumifs(wla, 'H', ['B', 'ufac1pp*']),
    },
    {
      name: 'SEO MOU',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1moua*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1mou*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1moua*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1moua*']) + sumifs(wla, 'H', ['B', 'ufac1moua*']),
    },
    {
      name: 'SD - ดิส',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1sd*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1sd*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1sd*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1sd*']) + sumifs(wla, 'H', ['B', 'ufac1sd*']),
    },
  ]

  const ucompanyTotal: UCompanyRow = {
    name: 'MYUFA (ไม่รวม ing&ink)',
    activeBet: ucompanyRows.reduce((s, r) => s + r.activeBet, 0),
    activeNew: ucompanyRows.reduce((s, r) => s + r.activeNew, 0),
    newMember: ucompanyRows.reduce((s, r) => s + r.newMember, 0),
    betAmount: ucompanyRows.reduce((s, r) => s + r.betAmount, 0),
    profit: ucompanyRows.reduce((s, r) => s + r.profit, 0),
  }

  // MKT Betting section (left bottom)
  const mktBettingRows: MKTBettingRow[] = [
    { agent: 'ZA', newUser: sumproductSingleSearch(daily, 'C', 'ufac1za*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1za*']) },
    { agent: 'ZD', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zd*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zd*']) },
    { agent: 'ZG', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zg*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zg*']) },
    { agent: 'ZJ', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zj*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zj*']) },
    { agent: 'ZM', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zm*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zm*']) },
    { agent: 'ZP', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zp*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zp*']) },
    { agent: 'ZS', newUser: sumproductSingleSearch(daily, 'C', 'ufac1zs*'), activeBet: sumifs(wla, 'C', ['B', 'ufac1zs*']) },
  ]

  // MKT Detail section (right bottom) — rows 22-30 in Active Report
  const mktDetailRows: MKTDetailRow[] = [
    {
      name: 'PRA',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1pra*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1pra*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1pra*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1pra*']) + sumifs(wla, 'H', ['B', 'ufac1pra*']),
    },
    {
      name: 'PRB Center',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1prb*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1prb*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1prb*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1prb*']) + sumifs(wla, 'H', ['B', 'ufac1prb*']),
    },
    {
      name: 'GM โกพล (ZA)',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1za*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1za*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1za*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1za*']) + sumifs(wla, 'H', ['B', 'ufac1za*']),
    },
    {
      name: 'GM โกพล (ZD)',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zd*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zd*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zd*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zd*']) + sumifs(wla, 'H', ['B', 'ufac1zd*']),
    },
    {
      name: 'GM เปา',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zg*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zg*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zg*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zg*']) + sumifs(wla, 'H', ['B', 'ufac1zg*']),
    },
    {
      name: 'GM เอ',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zj*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zj*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zj*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zj*']) + sumifs(wla, 'H', ['B', 'ufac1zj*']),
    },
    {
      name: 'GM แม็ค',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zm*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zm*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zm*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zm*']) + sumifs(wla, 'H', ['B', 'ufac1zm*']),
    },
    {
      name: 'GM โต้ง (ZP)',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zp*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zp*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zp*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zp*']) + sumifs(wla, 'H', ['B', 'ufac1zp*']),
    },
    {
      name: 'GM โต้ง (ZS)',
      activeBet: sumifs(wla, 'C', ['B', 'ufac1zs*']),
      activeNew: 0,
      newMember: sumproductSingleSearch(daily, 'C', 'ufac1zs*'),
      betAmount: sumifs(wla, 'F', ['B', 'ufac1zs*']),
      profit: sumifs(wla, 'G', ['B', 'ufac1zs*']) + sumifs(wla, 'H', ['B', 'ufac1zs*']),
    },
  ]

  const mktDetailTotal: UCompanyRow = {
    name: 'รวม',
    activeBet: mktDetailRows.reduce((s, r) => s + r.activeBet, 0),
    activeNew: mktDetailRows.reduce((s, r) => s + r.activeNew, 0),
    newMember: mktDetailRows.reduce((s, r) => s + r.newMember, 0),
    betAmount: mktDetailRows.reduce((s, r) => s + r.betAmount, 0),
    profit: mktDetailRows.reduce((s, r) => s + r.profit, 0),
  }

  const grandTotal: UCompanyRow = {
    name: 'รวม SEO+MKT',
    activeBet: ucompanyTotal.activeBet + mktDetailTotal.activeBet,
    activeNew: ucompanyTotal.activeNew + mktDetailTotal.activeNew,
    newMember: ucompanyTotal.newMember + mktDetailTotal.newMember,
    betAmount: ucompanyTotal.betAmount + mktDetailTotal.betAmount,
    profit: ucompanyTotal.profit + mktDetailTotal.profit,
  }

  const activeReport: ActiveReport = {
    reportDate,
    activeDailyRows,
    allSummary,
    ucompanyRows,
    ucompanyTotal,
    mktBettingRows,
    mktDetailRows,
    mktDetailTotal,
    grandTotal,
  }

  return { sendJobReport, activeReport, reportDate }
}
