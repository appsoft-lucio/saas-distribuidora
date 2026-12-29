import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { Empresa, PapelUsuario } from "../types/database";

/**
 * Representa os dados essenciais do perfil do usuário logado
 * buscados da tabela `public.usuarios_perfis`.
 */
interface PerfilUsuario {
  id: string;
  empresa_id: string | null;
  nome: string;
  papel: PapelUsuario;
}

/**
 * Contrato de dados e funções expostos pelo contexto global de autenticação.
 */
interface AuthContextData {
  user: User | null; // Usuário autenticado no Supabase Auth
  perfil: PerfilUsuario | null; // Dados de vínculo e permissão (admin, vendedor, cliente, etc.)
  empresa: Empresa | null; // Distribuidora (Tenant) à qual o usuário pertence
  carregando: boolean; // Indica se a sessão inicial ainda está sendo verificada
  sair: () => Promise<void>; // Encerra a sessão atual
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

/**
 * Provedor global responsável por gerenciar a sessão, carregar o perfil
 * e aplicar dinamicamente a identidade visual (White-Label) da distribuidora.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [carregando, setCarregando] = useState(true);

  /**
   * Busca o perfil do usuário e os dados da distribuidora vinculada.
   * Também injeta as cores personalizadas da empresa nas variáveis CSS globais.
   */
  async function carregarDadosUsuario(userId: string) {
    // 1. Consulta o perfil e o papel do usuário
    const { data: dadosPerfil } = await supabase
      .from("usuarios_perfis")
      .select("id, empresa_id, nome, papel")
      .eq("id", userId)
      .single();

    if (dadosPerfil) {
      setPerfil(dadosPerfil);

      // 2. Se o usuário estiver vinculado a uma distribuidora, carrega os dados dela
      if (dadosPerfil.empresa_id) {
        const { data: dadosEmpresa } = await supabase
          .from("empresas")
          .select("*")
          .eq("id", dadosPerfil.empresa_id)
          .single();

        if (dadosEmpresa) {
          setEmpresa(dadosEmpresa);

          // 3. Aplica o tema White-Label da distribuidora no root do documento
          document.documentElement.style.setProperty(
            "--cor-primaria",
            dadosEmpresa.cor_primaria,
          );
          document.documentElement.style.setProperty(
            "--cor-secundaria",
            dadosEmpresa.cor_secundaria,
          );
        }
      }
    }

    setCarregando(false);
  }

  useEffect(() => {
    // Verifica se já existe uma sessão ativa ao abrir o navegador/app
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        carregarDadosUsuario(session.user.id);
      } else {
        setCarregando(false);
      }
    });

    // Escuta mudanças de autenticação em tempo real (login, logout, refresh de token)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        carregarDadosUsuario(session.user.id);
      } else {
        // Limpa os estados e restaura as cores padrão da AppSoft ao deslogar
        setPerfil(null);
        setEmpresa(null);
        document.documentElement.style.setProperty("--cor-primaria", "#FF7A00");
        document.documentElement.style.setProperty(
          "--cor-secundaria",
          "#1E2738",
        );
        setCarregando(false);
      }
    });

    // Remove o listener quando o componente for desmontado
    return () => subscription.unsubscribe();
  }, []);

  /**
   * Desconecta o usuário do Supabase Auth.
   */
  async function sair() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ user, perfil, empresa, carregando, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook customizado para acessar os dados de autenticação em qualquer componente.
 */
export const useAuth = () => useContext(AuthContext);
