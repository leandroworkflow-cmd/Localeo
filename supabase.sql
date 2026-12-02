-- Rode no SQL Editor do Supabase
create table perfis(
  user_id uuid primary key references auth.users on delete cascade,
  nome text, cpf text, celular text, cnh_path text, endereco text, comprovante_path text,
  status text default 'pendente', ia_parecer jsonb, is_admin boolean default false,
  created_at timestamptz default now());
create table odometros(
  id bigserial primary key, user_id uuid references auth.users on delete cascade,
  foto_path text, km int, created_at timestamptz default now());
create table pagamentos(
  id bigserial primary key, user_id uuid references auth.users on delete cascade,
  valor numeric default 500, status text default 'pendente', mp_id text unique,
  created_at timestamptz default now());
alter table perfis enable row level security;
alter table odometros enable row level security;
alter table pagamentos enable row level security;

create function is_admin() returns boolean language sql security definer as
$$ select coalesce((select is_admin from perfis where user_id=auth.uid()),false) $$;

create policy "perfil proprio" on perfis for select using (user_id=auth.uid() or is_admin());
create policy "perfil insert" on perfis for insert with check (user_id=auth.uid());
create policy "perfil update" on perfis for update using (user_id=auth.uid());
revoke insert, update on perfis from authenticated;
grant insert(user_id,nome,cpf,celular,cnh_path,endereco,comprovante_path) on perfis to authenticated;
grant update(nome,cpf,celular,cnh_path,endereco,comprovante_path) on perfis to authenticated;

create policy "odo select" on odometros for select using (user_id=auth.uid() or is_admin());
create policy "odo insert" on odometros for insert with check (user_id=auth.uid());
create policy "pag select" on pagamentos for select using (user_id=auth.uid() or is_admin());

create function decidir(uid uuid, novo text) returns void language plpgsql security definer as
$$ begin
  if not is_admin() then raise exception 'sem permissao'; end if;
  update perfis set status=novo where user_id=uid;
end $$;

insert into storage.buckets(id,name,public) values('docs','docs',false);
create policy "docs insert" on storage.objects for insert to authenticated
  with check (bucket_id='docs' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "docs select" on storage.objects for select to authenticated
  using (bucket_id='docs' and ((storage.foldername(name))[1]=auth.uid()::text or is_admin()));

-- Depois de criar sua conta no app, vire admin:
-- update perfis set is_admin=true where user_id='SEU_USER_ID';
