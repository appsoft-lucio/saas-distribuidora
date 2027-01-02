import { useState, type FormEvent } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { clienteService } from "../../services/clienteService";
import { mascaraTelefone } from "../../utils/mascaras";

interface ModalMembroEquipeProps {
  aberto: boolean; // Controla se a janela está visível
  onFechar: () => void; // Fecha o modal
  onSalvoComSucesso: () => void; // Recarrega a lista da equipe após salvar
}

/**
 * Formulário para o administrador cadastrar Vendedores (Representantes),
 * Operadores de galpão ou Entregadores, gerando e-mail e senha de acesso.
 */
export function ModalMembroEquipe({
  aberto,
  onFechar,
  onSalvoComSucesso,
}: ModalMembroEquipeProps) {
  const { perfil } = useAuth();

  // Estados dos campos do formulário
  const [nome, setNome] = useState("");
  const [papel, setPapel] = useState<"vendedor" | "operador" | "entregador">(
    "vendedor",
  );
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [comissao, setComissao] = useState("0");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  if (!aberto) return null;

  /**
   * Envia os dados para o Supabase criar o usuário de login e vincular à distribuidora.
   */
  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    if (!perfil?.empresa_id) return;

    if (senha.length < 6) {
      setErro("A senha inicial deve ter pelo menos 6 caracteres.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await clienteService.cadastrarMembroEquipe({
        empresa_id: perfil.empresa_id,
        nome,
        email,
        senha,
        telefone,
        papel,
        comissao_percentual:
          papel === "vendedor" ? Number(comissao.replace(",", ".")) || 0 : 0,
      });

      // Limpa os campos após o cadastro
      setNome("");
      setTelefone("");
      setEmail("");
      setSenha("");
      setComissao("0");
      onSalvoComSucesso();
      onFechar();
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : "Erro ao cadastrar membro da equipe.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        {/* Cabeçalho escuro padrão AppSoft */}
        <div className="px-6 py-4 bg-[#1E2738] text-white flex items-center justify-between">
          <h2 className="text-lg font-bold">Novo Membro da Equipe</h2>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-6 space-y-4">
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {erro}
            </div>
          )}

          {/* Seletor de Função na Distribuidora */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Função / Cargo *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "vendedor", label: "Vendedor" },
                { id: "operador", label: "Operador" },
                { id: "entregador", label: "Entregador" },
              ].map((cargo) => (
                <button
                  key={cargo.id}
                  type="button"
                  onClick={() =>
                    setPapel(cargo.id as "vendedor" | "operador" | "entregador")
                  }
                  className={`py-2 px-3 rounded-lg border text-sm font-semibold cursor-pointer transition ${
                    papel === cargo.id
                      ? "border-[#FF7A00] bg-orange-50 text-[#FF7A00]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {cargo.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Carlos Eduardo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                WhatsApp / Telefone *
              </label>
              <input
                type="text"
                required
                placeholder="(31) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            {/* Campo de comissão aparece apenas quando o cargo é Vendedor */}
            {papel === "vendedor" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comissão (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="Ex: 3.5"
                  value={comissao}
                  onChange={(e) => setComissao(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
                />
              </div>
            )}
          </div>

          {/* Credenciais de Login para o App */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
            <h3 className="text-xs font-bold uppercase text-[#1E2738]">
              Acesso ao Aplicativo
            </h3>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                E-mail de Login *
              </label>
              <input
                type="email"
                required
                placeholder="vendedor@distribuidora.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Senha Inicial (mín. 6 dígitos) *
              </label>
              <div className="relative">
                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {mostrarSenha ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#FF7A00] hover:bg-[#e56d00] rounded-lg cursor-pointer disabled:opacity-50"
            >
              {salvando ? "Criando acesso..." : "Cadastrar Membro"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
