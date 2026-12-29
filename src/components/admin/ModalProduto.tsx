import { useState, type FormEvent } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";

interface ModalProdutoProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvoComSucesso: () => void;
}

interface EmbalagemForm {
  descricao: string;
  fator_conversao: number;
  preco_varejo: string;
  preco_atacado: string;
}

export function ModalProduto({
  aberto,
  onFechar,
  onSalvoComSucesso,
}: ModalProdutoProps) {
  const { perfil } = useAuth();

  const [nome, setNome] = useState("");
  const [estoqueInicial, setEstoqueInicial] = useState("0");
  const [disponivelDelivery, setDisponivelDelivery] = useState(true);
  const [disponivelB2b, setDisponivelB2b] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const [embalagens, setEmbalagens] = useState<EmbalagemForm[]>([
    {
      descricao: "Unidade",
      fator_conversao: 1,
      preco_varejo: "",
      preco_atacado: "",
    },
    {
      descricao: "Fardo c/ 12",
      fator_conversao: 12,
      preco_varejo: "",
      preco_atacado: "",
    },
  ]);

  if (!aberto) return null;

  function adicionarEmbalagem() {
    setEmbalagens([
      ...embalagens,
      {
        descricao: "",
        fator_conversao: 1,
        preco_varejo: "",
        preco_atacado: "",
      },
    ]);
  }

  function removerEmbalagem(index: number) {
    if (embalagens.length > 1) {
      setEmbalagens(embalagens.filter((_, i) => i !== index));
    }
  }

  function atualizarEmbalagem(
    index: number,
    campo: keyof EmbalagemForm,
    valor: string | number,
  ) {
    const copia = [...embalagens];
    copia[index] = { ...copia[index], [campo]: valor };
    setEmbalagens(copia);
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    if (!perfil?.empresa_id) return;

    setSalvando(true);
    setErro("");

    try {
      const { data: produtoCriado, error: errProd } = await supabase
        .from("produtos")
        .insert({
          empresa_id: perfil.empresa_id,
          nome,
          estoque_atual: Number(estoqueInicial),
          disponivel_delivery: disponivelDelivery,
          disponivel_b2b: disponivelB2b,
        })
        .select("id")
        .single();

      if (errProd) throw errProd;

      const payloadEmbalagens = embalagens.map((emb, idx) => ({
        empresa_id: perfil.empresa_id,
        produto_id: produtoCriado.id,
        descricao: emb.descricao,
        fator_conversao: Number(emb.fator_conversao),
        preco_varejo: Number(emb.preco_varejo.replace(",", ".")),
        preco_atacado: Number(emb.preco_atacado.replace(",", ".")),
        padrao_delivery: idx === 0,
        padrao_b2b: idx === embalagens.length - 1,
      }));

      const { error: errEmb } = await supabase
        .from("produtos_embalagens")
        .insert(payloadEmbalagens);
      if (errEmb) throw errEmb;

      setNome("");
      setEstoqueInicial("0");
      onSalvoComSucesso();
      onFechar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Erro ao salvar produto.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1E2738]">
            Cadastrar Nova Bebida
          </h2>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-6 overflow-y-auto space-y-5">
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
              {erro}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Produto *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Cerveja Pilsen 350ml"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estoque (Unid.) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={estoqueInicial}
                onChange={(e) => setEstoqueInicial(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={disponivelDelivery}
                onChange={(e) => setDisponivelDelivery(e.target.checked)}
              />
              Delivery (Varejo)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={disponivelB2b}
                onChange={(e) => setDisponivelB2b(e.target.checked)}
              />
              Atacado / Vendedores (B2B)
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1E2738]">
                Embalagens & Preços
              </h3>
              <button
                type="button"
                onClick={adicionarEmbalagem}
                className="text-xs flex items-center gap-1 text-[#FF7A00] font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Adicionar Formato
              </button>
            </div>

            {embalagens.map((emb, index) => (
              <div
                key={index}
                className="grid grid-cols-12 gap-2 items-end bg-gray-50 p-3 rounded-lg border border-gray-200"
              >
                <div className="col-span-4">
                  <label className="block text-xs text-gray-500 mb-1">
                    Descrição
                  </label>
                  <input
                    type="text"
                    required
                    value={emb.descricao}
                    onChange={(e) =>
                      atualizarEmbalagem(index, "descricao", e.target.value)
                    }
                    className="w-full px-2 py-1.5 text-sm bg-white border border-gray-300 rounded-md"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">
                    Qtd. Unid.
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={emb.fator_conversao}
                    onChange={(e) =>
                      atualizarEmbalagem(
                        index,
                        "fator_conversao",
                        Number(e.target.value),
                      )
                    }
                    className="w-full px-2 py-1.5 text-sm bg-white border border-gray-300 rounded-md"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">
                    R$ Delivery
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={emb.preco_varejo}
                    onChange={(e) =>
                      atualizarEmbalagem(index, "preco_varejo", e.target.value)
                    }
                    className="w-full px-2 py-1.5 text-sm bg-white border border-gray-300 rounded-md"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs text-gray-500 mb-1">
                    R$ Atacado
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={emb.preco_atacado}
                    onChange={(e) =>
                      atualizarEmbalagem(index, "preco_atacado", e.target.value)
                    }
                    className="w-full px-2 py-1.5 text-sm bg-white border border-gray-300 rounded-md"
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removerEmbalagem(index)}
                    disabled={embalagens.length === 1}
                    className="p-1.5 text-gray-400 hover:text-red-500 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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
              {salvando ? "Salvando..." : "Salvar Produto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
