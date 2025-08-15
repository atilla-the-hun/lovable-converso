-- Add 'voice' and 'style' columns to the 'companions' table
ALTER TABLE public.companions
ADD COLUMN voice TEXT NOT NULL DEFAULT 'default_voice',
ADD COLUMN style TEXT NOT NULL DEFAULT 'default_style';

-- Update the 'save_session_report_rpc' function
-- This will replace the existing function with the corrected parameter order
CREATE OR REPLACE FUNCTION public.save_session_report_rpc(
    p_companion_id UUID,
    p_session_start_time TIMESTAMP WITH TIME ZONE,
    p_session_end_time TIMESTAMP WITH TIME ZONE,
    p_transcript JSONB,
    p_questions_asked JSONB,
    p_user_answers JSONB,
    p_tutor_feedback TEXT,
    p_grade TEXT,
    p_user_internal_id UUID DEFAULT NULL,
    p_session_id TEXT DEFAULT NULL
)
RETURNS SETOF public.session_reports
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    INSERT INTO public.session_reports (
        companion_id,
        user_internal_id,
        session_id,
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
        p_user_internal_id,
        p_session_id,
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

-- Set up authentication for the RPC function (this will re-grant if it already exists)
GRANT EXECUTE ON FUNCTION public.save_session_report_rpc(UUID, TIMESTAMP WITH TIME ZONE, TIMESTAMP WITH TIME ZONE, JSONB, JSONB, JSONB, TEXT, TEXT, UUID, TEXT) TO authenticated;
