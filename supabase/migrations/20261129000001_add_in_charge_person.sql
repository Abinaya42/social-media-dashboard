-- ==============================================================================
-- ADD in_charge_person COLUMN TO social_accounts TABLE
-- ==============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'social_accounts' 
    AND column_name = 'in_charge_person'
  ) THEN
    ALTER TABLE public.social_accounts ADD COLUMN in_charge_person TEXT;
  END IF;
END $$;
