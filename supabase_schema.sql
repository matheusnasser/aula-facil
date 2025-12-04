-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  role text check (role in ('student', 'instructor')) not null,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create instructors table (extends profiles)
create table public.instructors (
  id uuid references public.profiles(id) on delete cascade not null primary key,
  bio text,
  hourly_rate numeric,
  service_area text,
  car_model text,
  status text check (status in ('pending', 'active', 'rejected')) default 'pending' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create instructor_documents table
create table public.instructor_documents (
  id uuid default uuid_generate_v4() primary key,
  instructor_id uuid references public.instructors(id) on delete cascade not null,
  document_type text check (document_type in ('cnh', 'crlv', 'insurance')) not null,
  file_url text not null,
  status text check (status in ('pending', 'verified', 'rejected')) default 'pending' not null,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)

-- Profiles policies
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- Instructors policies
alter table public.instructors enable row level security;

create policy "Active instructors are viewable by everyone"
  on public.instructors for select
  using ( status = 'active' or auth.uid() = id ); -- Allow instructors to see their own pending profile

create policy "Instructors can insert their own data"
  on public.instructors for insert
  with check ( auth.uid() = id );

create policy "Instructors can update own data"
  on public.instructors for update
  using ( auth.uid() = id );

-- Instructor Documents policies
alter table public.instructor_documents enable row level security;

create policy "Instructors can view their own documents"
  on public.instructor_documents for select
  using ( auth.uid() = instructor_id );

create policy "Instructors can upload their own documents"
  on public.instructor_documents for insert
  with check ( auth.uid() = instructor_id );

-- Storage Buckets
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
insert into storage.buckets (id, name, public) values ('documents', 'documents', false);

-- Storage Policies
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using ( bucket_id = 'avatars' );

create policy "Anyone can upload an avatar"
  on storage.objects for insert
  with check ( bucket_id = 'avatars' );

create policy "Instructors can upload documents"
  on storage.objects for insert
  with check ( bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1] );

create policy "Instructors can view own documents"
  on storage.objects for select
  using ( bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1] );

-- Trigger to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'role', new.raw_user_meta_data->>'full_name');
  
  if (new.raw_user_meta_data->>'role' = 'instructor') then
    insert into public.instructors (id) values (new.id);
  end if;
  
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

