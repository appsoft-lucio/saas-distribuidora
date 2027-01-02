import { useEffect, useState } from "react";
import { Plus, Search, Store, UserCheck, Briefcase } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  clienteService,
  type MembroEquipe,
} from "../../services/clienteService";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ModalCliente } from "../../components/admin/ModalCliente";
import { ModalMembroEquipe } from "../../components/admin/ModalMembroEquipe";
import type { Cliente } from "../../types/database";

/**
 * Tela de Gestão de Clientes (Delivery/B2B) e Equipe de Vendas da Distribuidora.
 */
export function ClientesAdmin() {
  const { perfil } = useAuth();

  // Controla qual aba está visível ('clientes' ou 'equipe')
  const [aba, setAba] = useState<"clientes" | "equipe">("clientes");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [equipe, setEquipe] = useState<MembroEquipe[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  // Controla a abertura dos dois modais de cadastro
  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [modalEquipeAberto, setModalEquipeAberto] = useState(false);

  /**
   * Carrega em paralelo a lista de clientes e a equipe da distribuidora logada.
   */
  async function carregarDados() {
    if (!perfil?.empresa_id) return;
    setCarregando(true);
    try {
      const [listaClientes, listaEquipe] = await Promise.all([
        clienteService.listarPorEmpresa(perfil.empresa_id),
        clienteService.listarEquipe(perfil.empresa_id),
      ]);
      setClientes(listaClientes);
      setEquipe(listaEquipe);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, [perfil?.empresa_id]);

  // Filtra apenas os vendedores para preencher o seletor dentro do ModalCliente
  const vendedores = equipe.filter((m) => m.papel === "vendedor");

  // Filtra os clientes pelo termo digitado na barra de busca
  const clientesFiltrados = clientes.filter(
    (c) =>
      c.nome_razao.toLowerCase().includes(busca.toLowerCase()) ||
      (c.nome_fantasia &&
        c.nome_fantasia.toLowerCase().includes(busca.toLowerCase())) ||
      c.cpf_cnpj.includes(busca),
  );

  return (
    <AdminLayout titulo="Clientes & Equipe de Vendas">
      {/* Navegação por Abas */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setAba("clientes")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
            aba === "clientes"
              ? "bg-[#1E2738] text-white"
              : "bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Bares, Mercados & Delivery ({clientes.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setAba("equipe")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
            aba === "equipe"
              ? "bg-[#1E2738] text-white"
              : "bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Vendedores & Equipe ({equipe.length})</span>
        </button>
      </div>

      {aba === "clientes" ? (
        <>
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar por nome, ponto ou CPF/CNPJ..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <button
              type="button"
              onClick={() => setModalClienteAberto(true)}
              className="flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Novo Cliente / Bar</span>
            </button>
          </div>

          {carregando ? (
            <div className="text-center py-12 text-gray-500">
              Carregando clientes...
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                    <th className="py-3.5 px-4">Cliente / Estabelecimento</th>
                    <th className="py-3.5 px-4">Tipo</th>
                    <th className="py-3.5 px-4">Contato / Bairro</th>
                    <th className="py-3.5 px-4">Crédito / Prazo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {clientesFiltrados.map((cli) => (
                    <tr key={cli.id} className="hover:bg-gray-50">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#1E2738]">
                          {cli.nome_fantasia || cli.nome_razao}
                        </p>
                        <p className="text-xs text-gray-500">{cli.cpf_cnpj}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {cli.tipo === "revendedor_b2b" ? (
                          <span className="px-2.5 py-0.5 text-xs rounded-full bg-orange-50 text-[#FF7A00] font-semibold">
                            Revenda B2B
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 font-medium">
                            Delivery
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600">
                        <p>{cli.telefone}</p>
                        <p className="text-xs text-gray-400">
                          {cli.bairro || "Endereço não informado"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {cli.tipo === "revendedor_b2b" ? (
                          <>
                            <p className="font-semibold text-gray-800">
                              Limite: R$ {Number(cli.limite_credito).toFixed(2)}
                            </p>
                            <p className="text-gray-500">
                              Prazo: {cli.prazo_pagamento_dias} dias
                            </p>
                          </>
                        ) : (
                          <span className="text-gray-400">À vista</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-500">
              Cadastre representantes externos, operadores de estoque e
              entregadores.
            </p>
            <button
              type="button"
              onClick={() => setModalEquipeAberto(true)}
              className="flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Novo Vendedor / Equipe</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-3.5 px-4">Nome</th>
                  <th className="py-3.5 px-4">Função</th>
                  <th className="py-3.5 px-4">Telefone</th>
                  <th className="py-3.5 px-4">Comissão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {equipe.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="py-3.5 px-4 font-semibold text-[#1E2738] flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#FF7A00]" />
                      <span>{m.nome}</span>
                    </td>
                    <td className="py-3.5 px-4 capitalize">{m.papel}</td>
                    <td className="py-3.5 px-4 text-gray-600">
                      {m.telefone || "-"}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#FF7A00]">
                      {Number(m.comissao_percentual).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ModalCliente
        aberto={modalClienteAberto}
        onFechar={() => setModalClienteAberto(false)}
        onSalvoComSucesso={carregarDados}
        vendedores={vendedores}
      />

      <ModalMembroEquipe
        aberto={modalEquipeAberto}
        onFechar={() => setModalEquipeAberto(false)}
        onSalvoComSucesso={carregarDados}
      />
    </AdminLayout>
  );
}
