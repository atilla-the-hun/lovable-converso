-- Drop the old save_session_report_rpc function if it exists
DROP FUNCTION IF EXISTS public.save_session_report_rpc(UUID, TIMESTAMP WITH TIME ZONE, TIMESTAMP WITH TIME ZONE, JSONB, JSONB, JSONB, TEXT, TEXT, UUID, TEXT);

-- Create a new SECURITY DEFINER function to save session reports
-- This function will run with the permissions of the function creator (e.g., supabase_admin)
-- and will bypass RLS policies on the session_reports table.
CREATE OR REPLACE FUNCTION public.save_session_report_security_definer(
    p_companion_id UUID,
    p_session_start_time TIMESTAMP WITH TIME ZONE,
    p_session_end_time TIMESTAMP WITH TIME ZONE,
    p_transcript JSONB,
    p_questions_asked JSONB,
    p_user_answers JSONB,
    p_tutor_feedback TEXT,
    p_grade TEXT
)
RETURNS SETOF public.session_reports
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_author_id UUID;
BEGIN
    -- Get the author_id from the companions table
    SELECT author_id INTO v_author_id
    FROM public.companions
    WHERE id = p_companion_id;

    IF v_author_id IS NULL THEN
        RAISE EXCEPTION 'Companion with ID % not found or has no author.', p_companion_id;
    END IF;

    RETURN QUERY
    INSERT INTO public.session_reports (
        companion_id,
        user_internal_id, -- This will now be the companion's author_id
        session_id,       -- This will be NULL as it's not used for linking to user profile
        session_start_time,
        session_end_time,
        transcript,
        questions_asked,
        user_answers,
        tutor_feedback,
        grade
    )
    VALUES (
        p_companion_id,
        v_author_id,
        NULL, -- Explicitly set session_id to NULL
        p_session_start_time,
        p_session_end_time,
        p_transcript,
        p_questions_asked,
        p_user_answers,
        p_tutor_feedback,
        p_grade
    )
    RETURNING *;
END;
$$;

-- Grant execution rights to authenticated users for the new security definer function
-- This allows your application to call the function.
GRANT EXECUTE ON FUNCTION public.save_session_report_security_definer(UUID, TIMESTAMP WITH TIME ZONE, TIMESTAMP WITH TIME ZONE, JSONB, JSONB, JSONB, TEXT, TEXT) TO authenticated;

-- Re-enable RLS on session_reports if it was disabled for testing
ALTER TABLE public.session_reports ENABLE ROW LEVEL SECURITY;

-- Delete ALL INSERT policies for session_reports, as the SECURITY DEFINER function bypasses them
DROP POLICY IF EXISTS "Allow authenticated users to insert their session reports" ON public.session_reports;
DROP POLICY IF EXISTS "Allow users to insert session reports" ON public.session_reports;
DROP POLICY IF EXISTS "Allow companion author to insert session reports" ON public.session_reports;
