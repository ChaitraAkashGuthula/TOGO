-- ==========================================
-- TOGO Supabase Schema Setup (Run in SQL Editor)
-- ==========================================

-- 1. Create Tables
CREATE TABLE public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT DEFAUlT 'package',
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    archived BOOLEAN DEFAULT false
);

CREATE TABLE public.brands (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "categoryIds" JSONB DEFAULT '[]'::jsonb,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    archived BOOLEAN DEFAULT false
);

CREATE TABLE public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "brandId" TEXT,
    "categoryId" TEXT,
    image TEXT,
    price NUMERIC DEFAULT 0,
    quantity INTEGER DEFAULT 0,
    "minStock" INTEGER DEFAULT 10,
    location JSONB DEFAULT '{"zone":"A", "rack":"01", "shelf":"01"}'::jsonb,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    archived BOOLEAN DEFAULT false
);

CREATE TABLE public.orders (
    id TEXT PRIMARY KEY,
    items JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'Received',
    priority TEXT DEFAULT 'Normal',
    note TEXT,
    history JSONB DEFAULT '[]'::jsonb,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    archived BOOLEAN DEFAULT false
);

CREATE TABLE public.activities (
    id TEXT PRIMARY KEY,
    type TEXT,
    description TEXT,
    details TEXT,
    "relatedId" TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.settings (
    id TEXT PRIMARY KEY,
    "warehouseName" TEXT DEFAULT 'TOGO Main Warehouse',
    "warehouseImage" TEXT,
    "adminName" TEXT DEFAULT 'Admin',
    "adminImage" TEXT,
    "adminRole" TEXT DEFAULT 'Warehouse Admin'
);

-- 2. Turn on Row Level Security (RLS)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 3. Create permissive policies for anon (For Hackathon Demo purposes)
-- This allows any client with the anon key to read, insert, update, and delete securely
CREATE POLICY "Allow public full access to categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to brands" ON public.brands FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to activities" ON public.activities FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to settings" ON public.settings FOR ALL USING (true) WITH CHECK (true);

-- 4. Enable Realtime on all tables
alter publication supabase_realtime add table public.categories;
alter publication supabase_realtime add table public.brands;
alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.activities;
alter publication supabase_realtime add table public.settings;

-- 5. Set up Storage Bucket for internal images
insert into storage.buckets (id, name, public) 
values ('togo-images', 'togo-images', true)
on conflict (id) do nothing;

CREATE POLICY "Allow public full access to togo-images" 
ON storage.objects FOR ALL
USING (bucket_id = 'togo-images')
WITH CHECK (bucket_id = 'togo-images');
