/* Configuração do site.
   SUPABASE: projeto do banco. Vazio = modo demonstração (tudo fica no navegador).
     url:     Project Settings > Data API > Project URL
     anonKey: Project Settings > API Keys > chave "anon" / "publishable" (é pública: pode ficar no código)
     NUNCA coloque aqui a chave "service_role" / "secret".
   SITE.demo: mostra a faixa "Demonstração" no topo.
   Projeto atual: bach-musicale-dev (organização HR Automation, São Paulo). */
window.UF = window.UF || {};
UF.SUPABASE = {
  url: "https://cqpnertzaufawzrjyzjt.supabase.co",
  anonKey: "sb_publishable_psgH7_s8-a-Uh5KOU1vBOQ_IZIAApLx"
};
UF.SITE = { demo: true };
