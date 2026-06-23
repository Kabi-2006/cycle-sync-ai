
-- Restore per-user RLS on profiles
DROP POLICY IF EXISTS "Allow public insert on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public read on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public update on profiles" ON public.profiles;

REVOKE ALL ON public.profiles FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
  ON public.profiles FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Restore per-user RLS on health_data
DROP POLICY IF EXISTS "Allow public insert on health_data" ON public.health_data;
DROP POLICY IF EXISTS "Allow public read on health_data" ON public.health_data;
DROP POLICY IF EXISTS "Allow public update on health_data" ON public.health_data;
DROP POLICY IF EXISTS "Allow public delete on health_data" ON public.health_data;

REVOKE ALL ON public.health_data FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.health_data TO authenticated;
GRANT ALL ON public.health_data TO service_role;

CREATE POLICY "Users can view own health data"
  ON public.health_data FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own health data"
  ON public.health_data FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own health data"
  ON public.health_data FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own health data"
  ON public.health_data FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Clean out any anonymous rows from the open-access period
DELETE FROM public.profiles WHERE user_id::text = 'anonymous' OR user_id IS NULL;
DELETE FROM public.health_data WHERE user_id::text = 'anonymous' OR user_id IS NULL;

-- Ensure auto-profile-creation trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
