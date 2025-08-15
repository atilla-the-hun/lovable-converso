-- Create the 'companions' table
CREATE TABLE public.companions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    voice TEXT NOT NULL,
    style TEXT NOT NULL,
    "lessonDuration" INTEGER NOT NULL,
    "questioningDuration" INTEGER NOT NULL,
    total_duration INTEGER NOT NULL,
    author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security for 'companions'
ALTER TABLE public.companions ENABLE ROW LEVEL SECURITY;

-- Policy for 'companions': Allow authenticated users to view all companions
CREATE POLICY "Allow all users to view companions" ON public.companions
FOR SELECT USING (true);

-- Policy for 'companions': Allow authenticated users to create their own companions
CREATE POLICY "Allow authenticated users to create companions" ON public.companions
FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Policy for 'companions': Allow authenticated users to update their own companions
CREATE POLICY "Allow authenticated users to update their own companions" ON public.companions
FOR UPDATE USING (auth.uid() = author_id);

-- Policy for 'companions': Allow authenticated users to delete their own companions
CREATE POLICY "Allow authenticated users to delete their own companions" ON public.companions
FOR DELETE USING (auth.uid() = author_id);


-- Create the 'session_history' table
CREATE TABLE public.session_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id UUID REFERENCES public.companions(id) ON DELETE CASCADE,
    user_internal_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT, -- For unauthenticated sessions
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT user_or_session_id_check CHECK (user_internal_id IS NOT NULL OR session_id IS NOT NULL)
);

-- Enable Row Level Security for 'session_history'
ALTER TABLE public.session_history ENABLE ROW LEVEL SECURITY;

-- Policy for 'session_history': Allow authenticated users to view their own session history
CREATE POLICY "Allow authenticated users to view their session history" ON public.session_history
FOR SELECT USING (auth.uid() = user_internal_id);

-- Policy for 'session_history': Allow authenticated users to insert their own session history
CREATE POLICY "Allow authenticated users to insert their session history" ON public.session_history
FOR INSERT WITH CHECK (auth.uid() = user_internal_id);


-- Create the 'session_reports' table
CREATE TABLE public.session_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id UUID REFERENCES public.companions(id) ON DELETE CASCADE,
    user_internal_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT, -- For unauthenticated sessions
    session_start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    session_end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    transcript JSONB NOT NULL,
    questions_asked JSONB NOT NULL,
    user_answers JSONB NOT NULL,
    tutor_feedback TEXT NOT NULL,
    grade TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT user_or_session_id_report_check CHECK (user_internal_id IS NOT NULL OR session_id IS NOT NULL)
);

-- Enable Row Level Security for 'session_reports'
ALTER TABLE public.session_reports ENABLE ROW LEVEL SECURITY;

-- Policy for 'session_reports': Allow authenticated users to view their own session reports
CREATE POLICY "Allow authenticated users to view their session reports" ON public.session_reports
FOR SELECT USING (auth.uid() = user_internal_id);

-- Policy for 'session_reports': Allow authenticated users to insert their own session reports
CREATE POLICY "Allow authenticated users to insert their session reports" ON public.session_reports
FOR INSERT WITH CHECK (auth.uid() = user_internal_id);


-- Create the 'bookmarks' table
CREATE TABLE public.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id UUID REFERENCES public.companions(id) ON DELETE CASCADE,
    user_internal_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (companion_id, user_internal_id) -- Ensure a user can only bookmark a companion once
);

-- Enable Row Level Security for 'bookmarks'
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Policy for 'bookmarks': Allow authenticated users to view their own bookmarks
CREATE POLICY "Allow authenticated users to view their bookmarks" ON public.bookmarks
FOR SELECT USING (auth.uid() = user_internal_id);

-- Policy for 'bookmarks': Allow authenticated users to insert their own bookmarks
CREATE POLICY "Allow authenticated users to insert their bookmarks" ON public.bookmarks
FOR INSERT WITH CHECK (auth.uid() = user_internal_id);

-- Policy for 'bookmarks': Allow authenticated users to delete their own bookmarks
CREATE POLICY "Allow authenticated users to delete their own bookmarks" ON public.bookmarks
FOR DELETE USING (auth.uid() = user_internal_id);


-- Create the 'save_session_report_rpc' function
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

-- Set up authentication for the RPC function
GRANT EXECUTE ON FUNCTION public.save_session_report_rpc(UUID, TIMESTAMP WITH TIME ZONE, TIMESTAMP WITH TIME ZONE, JSONB, JSONB, JSONB, TEXT, TEXT, UUID, TEXT) TO authenticated;
