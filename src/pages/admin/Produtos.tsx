import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ModalProduto } from "../../components/admin/ModalProduto";
import type { Produto, ProdutoEmbalagem } from "../../types/database";
import produtoPlaceholder from "../../assets/produto-placeholder.svg";

/**
 * Estende a interface base do Produto para incluir o array de embalagens
 * (Unidade, Fardo, Caixa) retornado pelo relacionamento do Supabase.
 */
interface ProdutoComEmbalagens extends Produto {
  produtos_embalagens: ProdutoEmbalagem[];
}

/**
 * Tela principal de Gestão de Produtos e Embalagens do Painel Administrativo.
 * Lista o estoque na menor unidade e exibe as tabelas de preço Varejo e Atacado.
 */
export function ProdutosAdmin() {
  const { perfil } = useAuth();

  // Estados da listagem, filtro de busca, carregamento e controle do modal
  const [produtos, setProdutos] = useState<ProdutoComEmbalagens[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);

  /**
   * Busca todos os produtos e suas respectivas embalagens da distribuidora logada.
   */
  async function carregarProdutos() {
    if (!perfil?.empresa_id) return;
    setCarregando(true);

    const { data, error } = await supabase
      .from("produtos")
      .select("*, produtos_embalagens(*)")
      .eq("empresa_id", perfil.empresa_id)
      .order("nome", { ascending: true });

    if (!error && data) {
      setProdutos(data as ProdutoComEmbalagens[]);
    }

    setCarregando(false);
  }

  // Carrega o catálogo assim que o perfil/empresa do usuário estiver disponível
  useEffect(() => {
    carregarProdutos();
  }, [perfil?.empresa_id]);

  // Filtra os produtos localmente conforme o texto digitado na busca
  const produtosFiltrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <AdminLayout titulo="Produtos & Embalagens">
      {/* Barra Superior: Campo de Busca + Botão Novo Produto */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar bebida por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
          />
        </div>

        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Novo Produto</span>
        </button>
      </div>

      {/* Conteúdo Principal: Carregando, Vazio ou Tabela de Produtos */}
      {carregando ? (
        <div className="text-center py-12 text-gray-500">
          Carregando catálogo...
        </div>
      ) : produtosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
          <p className="text-gray-500 mb-4">Nenhuma bebida encontrada.</p>
          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className="text-[#FF7A00] font-semibold hover:underline cursor-pointer"
          >
            Cadastrar primeiro produto
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-3.5 px-4">Produto</th>
                  <th className="py-3.5 px-4">Estoque Base</th>
                  <th className="py-3.5 px-4">Embalagens & Preços</th>
                  <th className="py-3.5 px-4">Canais Ativos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {produtosFiltrados.map((prod) => (
                  <tr key={prod.id} className="hover:bg-gray-50">
                    {/* Foto (ou placeholder) + Nome da bebida */}
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <img
                        src={prod.imagem_url || produtoPlaceholder}
                        alt={prod.nome}
                        className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                      />
                      <span className="font-semibold text-[#1E2738]">
                        {prod.nome}
                      </span>
                    </td>

                    {/* Saldo físico na menor unidade */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-bold text-gray-800">
                        {prod.estoque_atual}
                      </span>{" "}
                      <span className="text-xs text-gray-500">unid.</span>
                    </td>

                    {/* Chips com cada formato de venda e seus preços Varejo/Atacado */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {prod.produtos_embalagens?.map((emb) => (
                          <span
                            key={emb.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-gray-100 text-gray-700 border border-gray-200"
                          >
                            <strong>{emb.descricao}:</strong>
                            <span>
                              Deliv. R$ {Number(emb.preco_varejo).toFixed(2)}
                            </span>
                            <span className="text-gray-400">|</span>
                            <span className="text-[#FF7A00] font-semibold">
                              B2B R$ {Number(emb.preco_atacado).toFixed(2)}
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Indicadores de exibição no Delivery e Atacado */}
                    <td className="py-3.5 px-4 whitespace-nowrap space-x-1">
                      {prod.disponivel_delivery && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 font-medium">
                          Delivery
                        </span>
                      )}
                      {prod.disponivel_b2b && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-orange-50 text-[#FF7A00] font-medium">
                          Atacado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de Cadastro de Nova Bebida e Embalagens */}
      <ModalProduto
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvoComSucesso={carregarProdutos}
      />
    </AdminLayout>
  );
}
