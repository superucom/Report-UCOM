// ============================================================
// Types: Database Row Types for Supabase
// ============================================================

export interface UploadHistory {
  id: string
  report_date: string
  filename: string
  status: 'processing' | 'completed' | 'failed'
  created_by: string | null
  uploaded_at: string
  completed_at: string | null
  error_message: string | null
}

export interface ReportSummary {
  id: string
  report_date: string
  dashboard_type: 'send_job' | 'active'
  section: string
  metric_key: string
  metric_label: string
  value: number
  extra_json: Record<string, unknown> | null
  created_at: string
}

export interface ReportLine {
  id: string
  report_date: string
  dashboard_type: string
  section: string
  row_label: string
  col_data: Record<string, number | string | null>
  sort_order: number
  created_at: string
}

// Explicit Insert types (no auto-generated Omit issues)
export type UploadHistoryInsert = {
  report_date: string
  filename: string
  status?: 'processing' | 'completed' | 'failed'
  created_by?: string | null
  uploaded_at?: string
  completed_at?: string | null
  error_message?: string | null
}

export type ReportSummaryInsert = {
  report_date: string
  dashboard_type: 'send_job' | 'active'
  section: string
  metric_key: string
  metric_label: string
  value?: number
  extra_json?: Record<string, unknown> | null
}

export type ReportLineInsert = {
  report_date: string
  dashboard_type: string
  section: string
  row_label: string
  col_data: Record<string, number | string | null>
  sort_order?: number
}

export type Database = {
  public: {
    Tables: {
      upload_history: {
        Row: UploadHistory
        Insert: UploadHistoryInsert
        Update: Partial<UploadHistoryInsert>
      }
      report_summary: {
        Row: ReportSummary
        Insert: ReportSummaryInsert
        Update: Partial<ReportSummaryInsert>
      }
      report_lines: {
        Row: ReportLine
        Insert: ReportLineInsert
        Update: Partial<ReportLineInsert>
      }
    }
  }
}
