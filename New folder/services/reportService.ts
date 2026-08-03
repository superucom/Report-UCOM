'use server'
import { createServiceClient } from '@/lib/supabase/server'
import type { DashboardData } from '@/types/report'
import type { ReportSummaryInsert, ReportLineInsert } from '@/types/database'


// ─── Save computed summary to Supabase ───────────────────────
export async function saveDashboardData(data: DashboardData): Promise<void> {
  const supabase = createServiceClient()
  const { reportDate, sendJobReport, activeReport } = data

  // Delete existing data for this date first
  await supabase.from('report_summary').delete().eq('report_date', reportDate)
  await supabase.from('report_lines').delete().eq('report_date', reportDate)

  const summaryRows: ReportSummaryInsert[] = []

  // ── Send Job Report summaries ──────────────────────────────
  const seoSections = [
    { key: 'seo_e', data: sendJobReport.seoE },
    { key: 'seo_ppt', data: sendJobReport.seoPPT },
    { key: 'seo_ink', data: sendJobReport.seoINK },
    { key: 'seo_mou', data: sendJobReport.seoMOU },
    { key: 'seo_sd', data: sendJobReport.seoSD },
  ]

  for (const { key, data: sec } of seoSections) {
    summaryRows.push(
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'deposit', metric_label: 'ยอดฝาก', value: sec.summary.deposit },
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'withdraw', metric_label: 'ยอดถอน', value: sec.summary.withdraw },
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'bonus', metric_label: 'ยอดโบนัส', value: sec.summary.bonus },
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'active_member', metric_label: 'สมาชิกใช้งาน', value: sec.summary.activeMember },
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'auto_member', metric_label: 'Auto', value: sec.autoMember },
      { report_date: reportDate, dashboard_type: 'send_job', section: key, metric_key: 'total_new_user', metric_label: 'รวม', value: sec.totalNewUser },
    )
  }

  // MKT stats
  summaryRows.push(
    { report_date: reportDate, dashboard_type: 'send_job', section: 'mkt_stats', metric_key: 'total_register', metric_label: 'สมัครรวม', value: sendJobReport.mktStats.totalRegister },
    { report_date: reportDate, dashboard_type: 'send_job', section: 'mkt_stats', metric_key: 'web_register', metric_label: 'สมัครหน้าเว็บ', value: sendJobReport.mktStats.webRegister },
    { report_date: reportDate, dashboard_type: 'send_job', section: 'mkt_stats', metric_key: 'approve_count', metric_label: 'Approve', value: sendJobReport.mktStats.approveCount },
    { report_date: reportDate, dashboard_type: 'send_job', section: 'mkt_stats', metric_key: 'reject_count', metric_label: 'Reject', value: sendJobReport.mktStats.rejectCount },
  )

  // ── Active Report summaries ──────────────────────────────
  summaryRows.push(
    { report_date: reportDate, dashboard_type: 'active', section: 'all', metric_key: 'new_user', metric_label: 'New User', value: activeReport.allSummary.newUser },
    { report_date: reportDate, dashboard_type: 'active', section: 'all', metric_key: 'active_deposit', metric_label: 'User ฝากถอน', value: activeReport.allSummary.activeDeposit },
    { report_date: reportDate, dashboard_type: 'active', section: 'all', metric_key: 'active_bet', metric_label: 'User เดิมพัน', value: activeReport.allSummary.activeBet },
    { report_date: reportDate, dashboard_type: 'active', section: 'grand_total', metric_key: 'active_bet', metric_label: 'User เดิมพัน', value: activeReport.grandTotal.activeBet },
    { report_date: reportDate, dashboard_type: 'active', section: 'grand_total', metric_key: 'bet_amount', metric_label: 'TurnOver', value: activeReport.grandTotal.betAmount },
    { report_date: reportDate, dashboard_type: 'active', section: 'grand_total', metric_key: 'profit', metric_label: 'ผลต่าง', value: activeReport.grandTotal.profit },
    { report_date: reportDate, dashboard_type: 'active', section: 'grand_total', metric_key: 'new_member', metric_label: 'สมัครจริง', value: activeReport.grandTotal.newMember },
  )

  if (summaryRows.length > 0) {
    const { error } = await supabase.from('report_summary').insert(summaryRows)
    if (error) throw new Error(`Save summary failed: ${error.message}`)
  }

  // ── Save line data (rows for tables) ──────────────────────
  const lineRows: ReportLineInsert[] = []

  // Active daily rows
  activeReport.activeDailyRows.forEach((row, i) => {
    lineRows.push({
      report_date: reportDate, dashboard_type: 'active', section: 'active_daily',
      row_label: row.agent, sort_order: i,
      col_data: { newUser: row.newUser, activeDeposit: row.activeDeposit, activeBet: row.activeBet, betAmount: row.betAmount, profit: row.profit },
    })
  })

  // UCOMPANY rows
  activeReport.ucompanyRows.forEach((row, i) => {
    lineRows.push({
      report_date: reportDate, dashboard_type: 'active', section: 'ucompany',
      row_label: row.name, sort_order: i,
      col_data: { activeBet: row.activeBet, activeNew: row.activeNew, newMember: row.newMember, betAmount: row.betAmount, profit: row.profit },
    })
  })

  // MKT rows
  sendJobReport.mktRows.forEach((row, i) => {
    lineRows.push({
      report_date: reportDate, dashboard_type: 'send_job', section: 'mkt_table',
      row_label: row.agent, sort_order: i,
      col_data: { deposit: row.deposit, firstDeposit: row.firstDeposit, withdraw: row.withdraw, bonus: row.bonus, activeMember: row.activeMember, autoApprove: row.autoApprove, totalRegister: row.totalRegister },
    })
  })

  // MKT detail rows
  activeReport.mktDetailRows.forEach((row, i) => {
    lineRows.push({
      report_date: reportDate, dashboard_type: 'active', section: 'mkt_detail',
      row_label: row.name, sort_order: i,
      col_data: { activeBet: row.activeBet, activeNew: row.activeNew, newMember: row.newMember, betAmount: row.betAmount, profit: row.profit },
    })
  })

  if (lineRows.length > 0) {
    const { error } = await supabase.from('report_lines').insert(lineRows)
    if (error) throw new Error(`Save lines failed: ${error.message}`)
  }
}

// ─── Load dashboard data for a specific date ─────────────────
export async function loadDashboardData(reportDate: string): Promise<DashboardData | null> {
  const supabase = createServiceClient()

  const [summaryRes, linesRes] = await Promise.all([
    supabase.from('report_summary').select('*').eq('report_date', reportDate),
    supabase.from('report_lines').select('*').eq('report_date', reportDate).order('sort_order'),
  ])

  if (summaryRes.error || !summaryRes.data?.length) return null

  const summary = summaryRes.data
  const lines = linesRes.data ?? []

  const get = (type: string, section: string, key: string) =>
    summary.find(r => r.dashboard_type === type && r.section === section && r.metric_key === key)?.value ?? 0

  const getLines = (type: string, section: string) =>
    lines.filter(r => r.dashboard_type === type && r.section === section)

  const buildSeoSection = (key: string, title: string, lineAt: string) => ({
    title,
    summary: {
      deposit: get('send_job', key, 'deposit'),
      withdraw: get('send_job', key, 'withdraw'),
      bonus: get('send_job', key, 'bonus'),
      activeMember: get('send_job', key, 'active_member'),
    },
    lines: [{ lineAt, register: 0, followUp: 0, talk: 'Coming Soon' }],
    autoMember: get('send_job', key, 'auto_member'),
    totalNewUser: get('send_job', key, 'total_new_user'),
  })

  const mktTableLines = getLines('send_job', 'mkt_table')
  const activeDailyLines = getLines('active', 'active_daily')
  const ucompanyLines = getLines('active', 'ucompany')
  const mktDetailLines = getLines('active', 'mkt_detail')

  const toUCompanyRow = (r: any) => ({
    name: r.row_label,
    activeBet: r.col_data.activeBet ?? 0,
    activeNew: r.col_data.activeNew ?? 0,
    newMember: r.col_data.newMember ?? 0,
    betAmount: r.col_data.betAmount ?? 0,
    profit: r.col_data.profit ?? 0,
  })

  const ucompanyRows = ucompanyLines.map(toUCompanyRow)
  const mktDetailRows = mktDetailLines.map(toUCompanyRow)

  const sumRows = (rows: ReturnType<typeof toUCompanyRow>[], name: string) => ({
    name,
    activeBet: rows.reduce((s, r) => s + r.activeBet, 0),
    activeNew: rows.reduce((s, r) => s + r.activeNew, 0),
    newMember: rows.reduce((s, r) => s + r.newMember, 0),
    betAmount: rows.reduce((s, r) => s + r.betAmount, 0),
    profit: rows.reduce((s, r) => s + r.profit, 0),
  })

  const ucompanyTotal = sumRows(ucompanyRows, 'MYUFA (ไม่รวม ing&ink)')
  const mktDetailTotal = sumRows(mktDetailRows, 'รวม')
  const grandTotal = {
    name: 'รวม SEO+MKT',
    activeBet: ucompanyTotal.activeBet + mktDetailTotal.activeBet,
    activeNew: ucompanyTotal.activeNew + mktDetailTotal.activeNew,
    newMember: ucompanyTotal.newMember + mktDetailTotal.newMember,
    betAmount: ucompanyTotal.betAmount + mktDetailTotal.betAmount,
    profit: ucompanyTotal.profit + mktDetailTotal.profit,
  }

  return {
    reportDate,
    sendJobReport: {
      reportDate,
      seoE: buildSeoSection('seo_e', 'ส่งงาน SEO E', '@ucompanyv1'),
      seoPPT: buildSeoSection('seo_ppt', 'ส่งงาน SEO PP T', '@uppt_v1'),
      seoINK: buildSeoSection('seo_ink', 'ส่งงาน SEO INK', '@groupvip1'),
      seoMOU: buildSeoSection('seo_mou', 'ส่งงาน SEO MOU', '@ucmou'),
      seoSD: buildSeoSection('seo_sd', 'ส่งงาน SEO SD', '@ufabetsh'),
      mktRows: mktTableLines.map(r => ({
        agent: r.row_label,
        deposit: r.col_data.deposit ?? 0,
        firstDeposit: r.col_data.firstDeposit ?? 0,
        withdraw: r.col_data.withdraw ?? 0,
        bonus: r.col_data.bonus ?? 0,
        activeMember: r.col_data.activeMember ?? 0,
        autoApprove: r.col_data.autoApprove ?? 0,
        totalRegister: r.col_data.totalRegister ?? 0,
      })),
      mktStats: {
        totalRegister: get('send_job', 'mkt_stats', 'total_register'),
        webRegister: get('send_job', 'mkt_stats', 'web_register'),
        approveCount: get('send_job', 'mkt_stats', 'approve_count'),
        rejectCount: get('send_job', 'mkt_stats', 'reject_count'),
        manualCount: 0,
        diff: 0,
      },
    },
    activeReport: {
      reportDate,
      activeDailyRows: activeDailyLines.map(r => ({
        agent: r.row_label,
        newUser: r.col_data.newUser ?? 0,
        activeDeposit: r.col_data.activeDeposit ?? 0,
        activeBet: r.col_data.activeBet ?? 0,
        betAmount: r.col_data.betAmount ?? 0,
        profit: r.col_data.profit ?? 0,
      })),
      allSummary: {
        label: 'ALL',
        newUser: get('active', 'all', 'new_user'),
        activeDeposit: get('active', 'all', 'active_deposit'),
        userMovement: '-',
        activeBet: get('active', 'all', 'active_bet'),
      },
      ucompanyRows,
      ucompanyTotal,
      mktBettingRows: [],
      mktDetailRows,
      mktDetailTotal,
      grandTotal,
    },
  }
}

export async function checkReportExists(reportDate: string): Promise<boolean> {
  const supabase = createServiceClient()
  const { count } = await supabase
    .from('report_summary').select('id', { count: 'exact', head: true })
    .eq('report_date', reportDate)
  return (count ?? 0) > 0
}

export async function deleteReportByDate(reportDate: string): Promise<void> {
  const supabase = createServiceClient()
  await Promise.all([
    supabase.from('report_summary').delete().eq('report_date', reportDate),
    supabase.from('report_lines').delete().eq('report_date', reportDate),
    supabase.from('upload_history').delete().eq('report_date', reportDate),
  ])
}

export async function getAvailableDates(): Promise<string[]> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('upload_history').select('report_date').eq('status', 'completed').order('report_date', { ascending: false })
  return [...new Set((data ?? []).map(r => r.report_date))]
}
