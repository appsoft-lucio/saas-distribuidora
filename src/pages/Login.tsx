import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Lock, UserCheck, AlertCircle, Eye, EyeOff } from "lucide-react";
import logoAppSoft from "../assets/logo-appsoft-orange-semFundo.png";

/**
 * Tela de autenticação unificada da AppSoft.
 * Permite acesso via E-mail, Nome de Usuário, Telefone ou CNPJ + Senha.
 */
export function Login() {
  const navigate = useNavigate();

  // Estados do formulário e controle de visibilidade da senha
  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  /**
   * Traduz o identificador digitado (CNPJ, telefone, usuário ou e-mail)
   * e realiza a autenticação oficial no Supabase Auth.
   */
  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      // 1. Consulta a função RPC no PostgreSQL para descobrir o e-mail da conta
      const { data: emailResolvido, error: errRpc } = await supabase.rpc(
        "resolver_email_login",
        { identificador },
      );

      if (errRpc || !emailResolvido) {
        setErro("Usuário, telefone, CNPJ ou senha inválidos.");
        setCarregando(false);
        return;
      }

      // 2. Autentica no Supabase Auth usando o e-mail localizado + senha
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailResolvido,
        password: senha,
      });

      if (error || !data.user) {
        setErro("Usuário, telefone, CNPJ ou senha inválidos.");
        setCarregando(false);
        return;
      }

      // 3. Verifica o papel do usuário para redirecionar ao ambiente correto
      const { data: perfil } = await supabase
        .from("usuarios_perfis")
        .select("papel")
        .eq("id", data.user.id)
        .single();

      if (perfil?.papel === "superadmin") {
        navigate("/superadmin");
      } else if (perfil?.papel === "vendedor") {
        navigate("/vendedor");
      } else if (perfil?.papel === "admin" || perfil?.papel === "operador") {
        navigate("/admin/produtos");
      } else {
        navigate("/");
      }
    } catch {
      setErro("Erro ao conectar com o servidor. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#1E2738] px-4">
      {/* Logo oficial sobre o fundo escuro para contraste perfeito */}
      <div className="mb-6 flex flex-col items-center">
        <img
          src={logoAppSoft}
          alt="AppSoft"
          className="h-20 w-auto object-contain drop-shadow-md"
        />
        <p className="text-sm text-gray-300 mt-2">
          Gestão de Distribuidoras, Revenda & Delivery
        </p>
      </div>

      {/* Card branco de autenticação */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        {erro && (
          <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail, Usuário, Telefone ou CNPJ
            </label>
            <div className="relative">
              <UserCheck className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={identificador}
                onChange={(e) => setIdentificador(e.target.value)}
                placeholder="Ex: lucio, (31) 99999-9999 ou CNPJ"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type={mostrarSenha ? "text" : "password"}
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
              {/* Botão de alternância para exibir/ocultar a senha */}
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                tabIndex={-1}
                title={mostrarSenha ? "Esconder senha" : "Ver senha"}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {mostrarSenha ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-[#FF7A00] hover:bg-[#e56d00] text-white font-semibold py-2.5 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            {carregando ? "Verificando..." : "Entrar no Sistema"}
          </button>
        </form>
      </div>
    </div>
  );
}
