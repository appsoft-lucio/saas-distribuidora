import { useState } from "react";
import { X, Trash2, CheckCircle2 } from "lucide-react";
import type { FormaPagamento } from "../../types/database";

/** Representa cada item adicionado ao carrinho do representante */
export interface ItemCarrinhoVendedor {
  produto_id: string;
  produto_nome: string;
  embalagem_id: string;
  embalagem_descricao: string;
  fator_conversao: number;
  preco_atacado: number;
  quantidade: number;
}

interface CarrinhoVendedorModalProps {
  aberto: boolean;
  onFechar: () => void;
  clienteNome: string;
  itens: ItemCarrinhoVendedor[];
  onRemoverItem: (embalagemId: string) => void;
  onFinalizarPedido: (
    formaPagamento: FormaPagamento,
    observacoes: string,
  ) => Promise<void>;
}

/**
 * Tela de resumo e fechamento do pedido do representante comercial.
 */
export function CarrinhoVendedorModal({
  aberto,
  onFechar,
  clienteNome,
  itens,
  onRemoverItem,
  onFinalizarPedido,
}: CarrinhoVendedorModalProps) {
  const [formaPagamento, setFormaPagamento] =
    useState<FormaPagamento>("boleto_prazo");
  const [observacoes, setObservacoes] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (!aberto) return null;

  // Calcula o valor total do pedido no atacado
  const valorTotal = itens.reduce(
    (soma, item) => soma + item.preco_atacado * item.quantidade,
    0,
  );

  async function handleConfirmar() {
    if (itens.length === 0) return;
    setEnviando(true);
    try {
      await onFinalizarPedido(formaPagamento, observacoes);
      setObservacoes("");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Topo do Carrinho */}
        <div className="px-5 py-4 bg-[#1E2738] text-white flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-300 block">Pedido para</span>
            <h2 className="font-bold text-base truncate max-w-[260px]">
              {clienteNome}
            </h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Lista de Itens */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {itens.map((item) => (
            <div
              key={item.embalagem_id}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-200"
            >
              <div>
                <p className="font-semibold text-sm text-[#1E2738]">
                  {item.produto_nome}
                </p>
                <p className="text-xs text-gray-500">
                  {item.quantidade}x {item.embalagem_descricao} (R${" "}
                  {item.preco_atacado.toFixed(2)})
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-[#FF7A00]">
                  R$ {(item.quantidade * item.preco_atacado).toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoverItem(item.embalagem_id)}
                  className="text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Forma de Pagamento */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
              Condição de Pagamento
            </label>
            <select
              value={formaPagamento}
              onChange={(e) =>
                setFormaPagamento(e.target.value as FormaPagamento)
              }
              className="w-full px-3 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-[#FF7A00]"
            >
              <option value="boleto_prazo">Boleto a Prazo (Faturado)</option>
              <option value="pix">Pix na Entrega</option>
              <option value="dinheiro">Dinheiro na Entrega</option>
              <option value="cartao_debito">Cartão de Débito</option>
              <option value="cartao_credito">Cartão de Crédito</option>
            </select>
          </div>

          {/* Observações de Entrega */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
              Observações para a Expedição
            </label>
            <textarea
              rows={2}
              placeholder="Ex: Entregar pela manhã, trocar 5 caixas vazias..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-[#FF7A00]"
            />
          </div>
        </div>

        {/* Rodapé com Total e Botão de Confirmar */}
        <div className="p-5 border-t border-gray-200 bg-gray-50 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 font-medium">
              Total do Pedido (B2B)
            </span>
            <span className="text-xl font-extrabold text-[#1E2738]">
              R$ {valorTotal.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            disabled={enviando || itens.length === 0}
            onClick={handleConfirmar}
            className="w-full py-3 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{enviando ? "Gravando pedido..." : "Confirmar Pedido"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
