ALTER TABLE public.companions
RENAME COLUMN subject TO "assistantType";

ALTER TABLE public.companions
ALTER COLUMN "assistantType" TYPE TEXT[];
