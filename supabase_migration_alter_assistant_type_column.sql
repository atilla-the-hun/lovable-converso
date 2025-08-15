ALTER TABLE public.companions
ALTER COLUMN "assistantType" TYPE TEXT[] USING ARRAY["assistantType"];
