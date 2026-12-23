-- Dar acesso à Área da loja para uma pessoa da equipe.
--
-- 1) No Supabase: Authentication > Users > Add user > Create new user.
--    Informe o e-mail (é o "usuário" do login) e a senha, e marque "Auto Confirm User".
-- 2) Troque o e-mail e o nome abaixo e rode no SQL Editor.

insert into public.staff (user_id, name)
select id, 'Nome da pessoa'
from auth.users
where email = 'troque-pelo-email@exemplo.com'
on conflict (user_id) do update set name = excluded.name;

-- Conferir quem tem acesso:
-- select s.name, u.email, s.created_at from public.staff s join auth.users u on u.id = s.user_id;

-- Tirar o acesso de alguém:
-- delete from public.staff where user_id = (select id from auth.users where email = 'email@exemplo.com');
