-- Drop existing INSERT policy for session_reports if it exists
DROP POLICY IF EXISTS "Allow authenticated users to insert their session reports" ON public.session_reports;
DROP POLICY IF EXISTS "Allow users to insert session reports" ON public.session_reports;

-- New INSERT policy for session_reports: Only allow companion author to insert reports for their companions
CREATE POLICY "Allow companion author to insert session reports" ON public.session_reports
FOR INSERT WITH CHECK (auth.uid() = user_internal_id);
