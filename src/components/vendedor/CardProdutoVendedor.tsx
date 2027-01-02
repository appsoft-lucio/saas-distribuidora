import { Plus, Minus } from "lucide-react";
import type { ProdutoOfflineComEmbalagens } from "../../services/vendedorService";
import type { ItemCarrinhoVendedor } from "./CarrinhoVendedorModal";
import produtoPlaceholder from "../../assets/produto-placeholder.svg";

interface CardProdutoVendedorProps {
  produto: ProdutoOfflineComEmbalagens;
  carrinho: ItemCarrinhoVendedor[];
  onAlterarQuantidade: (
    prod: ProdutoOfflineComEmbalagens,
    embId: string,
    embDesc: string,
    fator: number,
    precoAtacado: number,
    delta: number,
  ) => void;
}

export function CardProdutoVendedor({
  produto,
  carrinho,
  onAlterarQuantidade,
}: CardProdutoVendedorProps) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-200 space-y-3">
      <div className="flex items-center gap-3">
        <img
          src={produto.imagem_url || produtoPlaceholder}
          alt={produto.nome}
          className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
        />
        <div>
          <h3 className="font-bold text-sm text-[#1E2738]">{produto.nome}</h3>
          <p className="text-xs text-gray-500">
            Estoque base: <strong>{produto.estoque_atual}</strong> unid.
          </p>
        </div>
      </div>

      <div className="divide-y divide-gray-100 border-t border-gray-100 pt-2">
        {produto.embalagens.map((emb) => {
          const qtd =
            carrinho.find((i) => i.embalagem_id === emb.id)?.quantidade || 0;
          return (
            <div
              key={emb.id}
              className="py-2 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-gray-800">
                  {emb.descricao}
                </p>
                <p className="text-xs font-bold text-[#FF7A00]">
                  Atacado: R$ {Number(emb.preco_atacado).toFixed(2)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onAlterarQuantidade(
                      produto,
                      emb.id,
                      emb.descricao,
                      emb.fator_conversao,
                      emb.preco_atacado,
                      -1,
                    )
                  }
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center font-bold text-sm text-[#1E2738]">
                  {qtd}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAlterarQuantidade(
                      produto,
                      emb.id,
                      emb.descricao,
                      emb.fator_conversao,
                      emb.preco_atacado,
                      1,
                    )
                  }
                  className="w-8 h-8 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
