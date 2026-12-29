import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Building2, Power, LogOut, ExternalLink } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { ModalEmpresa } from "../../components/superadmin/ModalEmpresa";
import type { Empresa } from "../../types/database";
import logoAppSoft from "../../assets/logo-appsoft-orange-semFundo.png";

/**
 * Tela principal do SuperAdmin (AppSoft).
 * Lista todas as distribuidoras clientes, permite ativar/inativar e acessar o painel de testes.
 */
export function SuperAdminEmpresas() {
  const { sair } = useAuth();
  const navigate = useNavigate();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);

  /** Busca todas as distribuidoras no banco */
  async function carregarEmpresas() {
    setCarregando(true);
    const { data, error } = await supabase
      .from("empresas")
      .select("*")
      .order("criado_em", { ascending: false });

    if (!error && data) {
      setEmpresas(data);
    }
    setCarregando(false);
  }

  useEffect(() => {
    carregarEmpresas();
  }, []);

  /** Ativa ou inativa uma distribuidora */
  async function alternarStatusEmpresa(empresa: Empresa) {
    const novoStatus = !empresa.ativo;

    setEmpresas((atual) =>
      atual.map((item) =>
        item.id === empresa.id ? { ...item, ativo: novoStatus } : item,
      ),
    );

    const { error } = await supabase
      .from("empresas")
      .update({ ativo: novoStatus })
      .eq("id", empresa.id);

    if (error) {
      carregarEmpresas();
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Cabeçalho Escuro AppSoft */}
      <header className="bg-[#1E2738] text-white shadow-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={logoAppSoft}
              alt="AppSoft"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden sm:inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
              Painel Master SaaS
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/produtos")}
              className="text-xs sm:text-sm px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>Acessar Painel Distribuidora</span>
              <ExternalLink className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={sair}
              title="Sair do sistema"
              className="p-2 text-gray-300 hover:text-red-400 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1E2738]">
              Distribuidoras Clientes
            </h1>
            <p className="text-sm text-gray-500">
              Gerencie os clientes ativos, links de delivery e identidade visual
              White-Label.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className="flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-semibold px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Distribuidora</span>
          </button>
        </div>

        {/* Listagem em Cards */}
        {carregando ? (
          <div className="text-center py-12 text-gray-500">
            Carregando distribuidoras...
          </div>
        ) : empresas.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">
              Nenhuma distribuidora cadastrada ainda.
            </p>
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="text-[#FF7A00] font-semibold hover:underline cursor-pointer"
            >
              Cadastrar meu primeiro cliente
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {empresas.map((emp) => (
              <div
                key={emp.id}
                className={`bg-white rounded-xl border p-5 shadow-sm flex flex-col justify-between transition ${
                  emp.ativo
                    ? "border-gray-200"
                    : "border-red-200 opacity-75 bg-red-50/20"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-[#1E2738]">
                        {emp.nome_fantasia}
                      </h3>
                      <p className="text-xs text-gray-500">CNPJ: {emp.cnpj}</p>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                        emp.ativo
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {emp.ativo ? "Ativa" : "Inativa"}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-gray-600 bg-gray-50 p-3 rounded-lg mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Link Delivery:</span>
                      <span className="font-mono font-medium text-[#1E2738]">
                        /loja/{emp.slug}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Cores White-Label:</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: emp.cor_primaria }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: emp.cor_secundaria }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => alternarStatusEmpresa(emp)}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 border transition cursor-pointer ${
                    emp.ativo
                      ? "border-red-200 text-red-600 hover:bg-red-50"
                      : "border-green-200 text-green-700 bg-green-50 hover:bg-green-100"
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>
                    {emp.ativo
                      ? "Inativar Distribuidora"
                      : "Reativar Distribuidora"}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <ModalEmpresa
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvoComSucesso={carregarEmpresas}
      />
    </div>
  );
}
