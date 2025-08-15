-- Drop existing SELECT policy for session_reports if it exists
DROP POLICY IF EXISTS "Allow authenticated users to view their session reports" ON public.session_reports;

-- New SELECT policy for session_reports: Allow users to view reports for companions they have created
CREATE POLICY "Allow users to view reports for their created companions" ON public.session_reports
FOR SELECT USING (
    EXISTS (
        SELECT 1
        FROM public.companions
        WHERE companions.id = session_reports.companion_id
        AND companions.author_id = auth.uid()
    )
);
