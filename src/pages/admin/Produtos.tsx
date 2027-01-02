import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  produtoService,
  type ProdutoComEmbalagens,
} from "../../services/produtoService";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ModalProduto } from "../../components/admin/ModalProduto";
import produtoPlaceholder from "../../assets/produto-placeholder.svg";

export function ProdutosAdmin() {
  const { perfil } = useAuth();

  const [produtos, setProdutos] = useState<ProdutoComEmbalagens[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);

  async function carregarProdutos() {
    if (!perfil?.empresa_id) {
      setCarregando(false);
      return;
    }

    setCarregando(true);
    try {
      const lista = await produtoService.listarPorEmpresa(perfil.empresa_id);
      setProdutos(lista);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, [perfil?.empresa_id]);

  function formatarEstoqueComFardos(prod: ProdutoComEmbalagens) {
    const embFardo = prod.produtos_embalagens?.find(
      (e) => e.fator_conversao > 1,
    );
    if (!embFardo) return null;

    const fator = embFardo.fator_conversao;
    const fardosInteiros = Math.floor(prod.estoque_atual / fator);
    const sobraUnidades = prod.estoque_atual % fator;

    if (fardosInteiros === 0) return null;

    return sobraUnidades > 0
      ? `${fardosInteiros} fardos + ${sobraUnidades} unid.`
      : `${fardosInteiros} fardos fechados`;
  }

  const produtosFiltrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <AdminLayout titulo="Produtos & Embalagens">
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
                {produtosFiltrados.map((prod) => {
                  const resumoFardos = formatarEstoqueComFardos(prod);
                  return (
                    <tr key={prod.id} className="hover:bg-gray-50">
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

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div>
                          <span className="font-bold text-gray-800">
                            {prod.estoque_atual}
                          </span>{" "}
                          <span className="text-xs text-gray-500">unid.</span>
                        </div>
                        {resumoFardos && (
                          <span className="text-xs text-[#FF7A00] font-medium block">
                            ({resumoFardos})
                          </span>
                        )}
                      </td>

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
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalProduto
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvoComSucesso={carregarProdutos}
      />
    </AdminLayout>
  );
}
