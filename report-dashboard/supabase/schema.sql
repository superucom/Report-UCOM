-- =============================================
-- UCOM Report Dashboard — Supabase Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- Table: upload_history
-- =============================================
CREATE TABLE IF NOT EXISTS public.upload_history (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  report_date   DATE NOT NULL,
  filename      TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','completed','failed')),
  created_by    TEXT,
  uploaded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMPTZ,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_upload_history_report_date ON public.upload_history(report_date DESC);
CREATE INDEX IF NOT EXISTS idx_upload_history_status ON public.upload_history(status);

-- =============================================
-- Table: report_summary
-- =============================================
CREATE TABLE IF NOT EXISTS public.report_summary (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  report_date    DATE NOT NULL,
  dashboard_type TEXT NOT NULL CHECK (dashboard_type IN ('send_job','active')),
  section        TEXT NOT NULL,
  metric_key     TEXT NOT NULL,
  metric_label   TEXT NOT NULL,
  value          NUMERIC DEFAULT 0,
  extra_json     JSONB,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_summary_date_type ON public.report_summary(report_date, dashboard_type);
CREATE INDEX IF NOT EXISTS idx_report_summary_section ON public.report_summary(report_date, dashboard_type, section);
CREATE UNIQUE INDEX IF NOT EXISTS idx_report_summary_unique ON public.report_summary(report_date, dashboard_type, section, metric_key);

-- =============================================
-- Table: report_lines (for table rows - SEO lines, MKT rows, etc.)
-- =============================================
CREATE TABLE IF NOT EXISTS public.report_lines (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  report_date    DATE NOT NULL,
  dashboard_type TEXT NOT NULL,
  section        TEXT NOT NULL,
  row_label      TEXT NOT NULL,
  col_data       JSONB NOT NULL DEFAULT '{}',
  sort_order     INTEGER DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_lines_date ON public.report_lines(report_date, dashboard_type, section);
CREATE UNIQUE INDEX IF NOT EXISTS idx_report_lines_unique ON public.report_lines(report_date, dashboard_type, section, row_label);

-- =============================================
-- Row Level Security (RLS)
-- =============================================
ALTER TABLE public.upload_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_lines ENABLE ROW LEVEL SECURITY;

-- Allow full access for authenticated users (service role bypasses RLS automatically)
CREATE POLICY "Allow all for authenticated" ON public.upload_history
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all for authenticated" ON public.report_summary
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all for authenticated" ON public.report_lines
  FOR ALL USING (true) WITH CHECK (true);

-- =============================================
-- Supabase Storage Bucket
-- =============================================
-- Run this separately if needed:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('excel-uploads', 'excel-uploads', false);

-- =============================================
-- Helper Function: Delete report by date
-- =============================================
CREATE OR REPLACE FUNCTION delete_report_by_date(p_date DATE)
RETURNS VOID AS $$
BEGIN
  DELETE FROM public.report_summary WHERE report_date = p_date;
  DELETE FROM public.report_lines WHERE report_date = p_date;
  DELETE FROM public.upload_history WHERE report_date = p_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- Sample query to verify:
-- SELECT * FROM report_summary WHERE report_date = CURRENT_DATE ORDER BY section, metric_key;
-- =============================================
