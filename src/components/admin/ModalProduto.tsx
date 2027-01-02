import { useState, type FormEvent } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { produtoService } from "../../services/produtoService";
import { UploadFotoProduto } from "./UploadFotoProduto";
import { EntradaEstoqueProduto } from "./EntradaEstoqueProduto";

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
  const [modoEstoque, setModoEstoque] = useState<"unidade" | "fardo">(
    "unidade",
  );
  const [disponivelDelivery, setDisponivelDelivery] = useState(true);
  const [disponivelB2b, setDisponivelB2b] = useState(true);
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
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

  // Pega o fator da embalagem de fardo (ou maior embalagem cadastrada)
  const embalagemFardo =
    embalagens.find((e) => e.fator_conversao > 1) || embalagens[0];
  const fatorFardo = Math.max(1, Number(embalagemFardo?.fator_conversao || 1));

  function selecionarImagem(file: File) {
    if (file.size > 2 * 1024 * 1024) {
      setErro("A imagem deve ter no máximo 2MB.");
      return;
    }
    setErro("");
    setArquivoImagem(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function removerImagem() {
    setArquivoImagem(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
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
    if (!perfil?.empresa_id) {
      setErro("Nenhuma distribuidora vinculada ao usuário logado.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      const imagemUrl = arquivoImagem
        ? await produtoService.uploadImagem(perfil.empresa_id, arquivoImagem)
        : null;

      const estoqueCalculado =
        modoEstoque === "fardo"
          ? Number(estoqueInicial) * fatorFardo
          : Number(estoqueInicial);

      await produtoService.criarComEmbalagens({
        empresa_id: perfil.empresa_id,
        nome,
        estoque_atual: estoqueCalculado,
        disponivel_delivery: disponivelDelivery,
        disponivel_b2b: disponivelB2b,
        imagem_url: imagemUrl,
        embalagens: embalagens.map((emb) => ({
          descricao: emb.descricao,
          fator_conversao: Number(emb.fator_conversao),
          preco_varejo: Number(emb.preco_varejo.replace(",", ".")),
          preco_atacado: Number(emb.preco_atacado.replace(",", ".")),
        })),
      });

      setNome("");
      setEstoqueInicial("0");
      setModoEstoque("unidade");
      removerImagem();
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
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E2738] text-white flex items-center justify-between">
          <h2 className="text-lg font-bold">Cadastrar Nova Bebida</h2>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-6 overflow-y-auto space-y-5">
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {erro}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <UploadFotoProduto
              previewUrl={previewUrl}
              onSelecionar={selecionarImagem}
              onRemover={removerImagem}
            />

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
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

              <EntradaEstoqueProduto
                quantidade={estoqueInicial}
                onQuantidadeChange={setEstoqueInicial}
                modo={modoEstoque}
                onModoChange={setModoEstoque}
                fatorFardo={fatorFardo}
              />
            </div>
          </div>

          <div className="flex gap-6 text-sm text-gray-700">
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
                onClick={() =>
                  setEmbalagens([
                    ...embalagens,
                    {
                      descricao: "",
                      fator_conversao: 1,
                      preco_varejo: "",
                      preco_atacado: "",
                    },
                  ])
                }
                className="text-xs flex items-center gap-1 text-[#FF7A00] font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Adicionar Formato
              </button>
            </div>

            {embalagens.map((emb, idx) => (
              <div
                key={idx}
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
                      atualizarEmbalagem(idx, "descricao", e.target.value)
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
                        idx,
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
                      atualizarEmbalagem(idx, "preco_varejo", e.target.value)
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
                      atualizarEmbalagem(idx, "preco_atacado", e.target.value)
                    }
                    className="w-full px-2 py-1.5 text-sm bg-white border border-gray-300 rounded-md"
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      embalagens.length > 1 &&
                      setEmbalagens(embalagens.filter((_, i) => i !== idx))
                    }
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
