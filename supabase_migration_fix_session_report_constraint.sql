-- Drop the existing function to avoid conflicts
DROP FUNCTION IF EXISTS save_session_report_security_definer(uuid, timestamp with time zone, timestamp with time zone, jsonb, text, text[], text, text);

-- Create the updated RPC function to save the new session report data
CREATE OR REPLACE FUNCTION save_session_report_security_definer(
    p_companion_id uuid,
    p_session_start_time timestamp with time zone,
    p_session_end_time timestamp with time zone,
    p_transcript jsonb,
    p_summary text,
    p_key_topics text[],
    p_performance_analysis text,
    p_user_sentiment text,
    p_user_id uuid DEFAULT NULL,
    p_session_id text DEFAULT NULL
)
RETURNS SETOF session_reports
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session_id_out uuid;
BEGIN
    -- Insert the new session report
    INSERT INTO public.session_reports (
        companion_id,
        user_internal_id,
        session_id,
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
        p_user_id,
        p_session_id,
        p_session_start_time,
        p_session_end_time,
        p_transcript,
        p_summary,
        p_key_topics,
        p_performance_analysis,
        p_user_sentiment
    )
    RETURNING id INTO v_session_id_out;

    -- Return the newly created session report
    RETURN QUERY SELECT * FROM public.session_reports WHERE id = v_session_id_out;
END;
$$;
