-- Migration: Add detailed reporting fields to event_reports and cc_meetings_log
-- Run this SQL in your Supabase SQL Editor

ALTER TABLE public.event_reports
  ADD COLUMN IF NOT EXISTS village TEXT,
  ADD COLUMN IF NOT EXISTS group_name TEXT,
  ADD COLUMN IF NOT EXISTS event_type TEXT,
  ADD COLUMN IF NOT EXISTS male_participants INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS female_participants INTEGER DEFAULT 0;

ALTER TABLE public.cc_meetings_log
  ADD COLUMN IF NOT EXISTS total_members INTEGER DEFAULT 0;

-- Allow staff & admin to update/delete event_reports and cc_meetings_log cleanly
DROP POLICY IF EXISTS "Allow authenticated delete access to cc_meetings_log" ON public.cc_meetings_log;
CREATE POLICY "Allow authenticated delete access to cc_meetings_log"
  ON public.cc_meetings_log FOR DELETE
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow authenticated update access to cc_meetings_log" ON public.cc_meetings_log;
CREATE POLICY "Allow authenticated update access to cc_meetings_log"
  ON public.cc_meetings_log FOR UPDATE
  USING (auth.role() = 'authenticated');
