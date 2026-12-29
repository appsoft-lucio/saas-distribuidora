import { createClient } from "@supabase/supabase-js";

/**
 * Lê as credenciais do projeto Supabase configuradas no arquivo `.env.local`.
 * O prefixo `VITE_` é obrigatório para o Vite expor as variáveis ao front-end.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validação preventiva para evitar falhas silenciosas caso o .env.local não esteja configurado
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não encontradas no .env.local.",
  );
}

/**
 * Instância única (Singleton) do cliente Supabase usada em toda a aplicação.
 * Mantém a sessão salva no navegador e renova o token JWT automaticamente.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
