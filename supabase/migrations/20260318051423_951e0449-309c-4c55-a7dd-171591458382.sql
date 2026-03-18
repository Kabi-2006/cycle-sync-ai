-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view their own health data" ON public.health_data;
DROP POLICY IF EXISTS "Users can insert their own health data" ON public.health_data;
DROP POLICY IF EXISTS "Users can update their own health data" ON public.health_data;
DROP POLICY IF EXISTS "Users can delete their own health data" ON public.health_data;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create public access policies
CREATE POLICY "Allow public read on health_data" ON public.health_data FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on health_data" ON public.health_data FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on health_data" ON public.health_data FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "Allow public delete on health_data" ON public.health_data FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Allow public read on profiles" ON public.profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on profiles" ON public.profiles FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on profiles" ON public.profiles FOR UPDATE TO anon, authenticated USING (true);