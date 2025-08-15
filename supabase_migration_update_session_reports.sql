-- Drop the existing function and table to avoid conflicts
DROP FUNCTION IF EXISTS save_session_report_security_definer(text, uuid, timestamp with time zone, timestamp with time zone, jsonb, text[], text[], text, text);
ALTER TABLE session_reports
DROP COLUMN IF EXISTS questions_asked,
DROP COLUMN IF EXISTS user_answers,
DROP COLUMN IF EXISTS tutor_feedback,
DROP COLUMN IF EXISTS grade;

-- Add the new columns for the updated session report structure
ALTER TABLE session_reports
ADD COLUMN IF NOT EXISTS summary text,
ADD COLUMN IF NOT EXISTS key_topics text[],
ADD COLUMN IF NOT EXISTS performance_analysis text,
ADD COLUMN IF NOT EXISTS user_sentiment text;

-- Create the updated RPC function to save the new session report data
CREATE OR REPLACE FUNCTION save_session_report_security_definer(
    p_companion_id uuid,
    p_session_start_time timestamp with time zone,
    p_session_end_time timestamp with time zone,
    p_transcript jsonb,
    p_summary text,
    p_key_topics text[],
    p_performance_analysis text,
    p_user_sentiment text
)
RETURNS SETOF session_reports
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id uuid;
    v_session_id uuid;
BEGIN
    -- Get the user ID from the current session
    v_user_id := auth.uid();

    -- Insert the new session report
    INSERT INTO public.session_reports (
        companion_id,
        user_internal_id,
        session_start_time,
        session_end_time,
        transcript,
        summary,
        key_topics,
        performance_analysis,
        user_sentiment
    )
    VALUES (
        p_companion_id,
        v_user_id,
        p_session_start_time,
        p_session_end_time,
        p_transcript,
        p_summary,
        p_key_topics,
        p_performance_analysis,
        p_user_sentiment
    )
    RETURNING * INTO v_session_id;

    -- Return the newly created session report
    RETURN QUERY SELECT * FROM public.session_reports WHERE id = v_session_id;
END;
$$;
