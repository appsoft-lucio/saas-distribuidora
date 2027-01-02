import { localDB } from "../lib/db";
import { syncService } from "./syncService";
import type {
  Cliente,
  Produto,
  ProdutoEmbalagem,
  PedidoOffline,
  PedidoOfflineItem,
  FormaPagamento,
} from "../types/database";

/** Produto combinado com suas embalagens (Unidade, Fardo, Caixa) lido do banco offline */
export interface ProdutoOfflineComEmbalagens extends Produto {
  embalagens: ProdutoEmbalagem[];
}

/**
 * Serviço exclusivo do App do Vendedor (Força de Vendas).
 * Opera 100% sobre o IndexedDB (Dexie) para funcionar com ou sem internet.
 */
export const vendedorService = {
  /**
   * Carrega a carteira de clientes (bares/mercados) e o catálogo B2B salvos no aparelho.
   */
  async carregarCatalogoEClientesOffline(empresaId: string): Promise<{
    clientes: Cliente[];
    produtos: ProdutoOfflineComEmbalagens[];
  }> {
    // 1. Busca clientes, produtos e embalagens do banco local (Dexie) em paralelo
    const [todosClientes, todosProdutos, todasEmbalagens] = await Promise.all([
      localDB.clientes.where("empresa_id").equals(empresaId).toArray(),
      localDB.produtos.where("empresa_id").equals(empresaId).toArray(),
      localDB.embalagens.where("empresa_id").equals(empresaId).toArray(),
    ]);

    // 2. Filtra apenas produtos habilitados para venda B2B / Atacado e monta com suas embalagens
    const produtosB2B: ProdutoOfflineComEmbalagens[] = todosProdutos
      .filter((p) => p.disponivel_b2b && p.ativo)
      .map((prod) => ({
        ...prod,
        embalagens: todasEmbalagens.filter(
          (emb) => emb.produto_id === prod.id && emb.ativo,
        ),
      }));

    return {
      clientes: todosClientes,
      produtos: produtosB2B,
    };
  },

  /**
   * Conta quantos pedidos feitos na rua ainda estão aguardando internet para subir.
   */
  async contarPedidosPendentes(): Promise<number> {
    return await localDB.fila_pedidos.filter((p) => !p.sincronizado).count();
  },

  /**
   * Grava o pedido localmente no celular e, se houver internet, já envia para a distribuidora.
   */
  async registrarPedidoVendedor(dados: {
    empresa_id: string;
    cliente_id: string;
    vendedor_id: string;
    forma_pagamento: FormaPagamento;
    itens: PedidoOfflineItem[];
    observacoes?: string;
  }): Promise<{ sincronizadoNaHora: boolean }> {
    // Soma o valor total de todos os itens do carrinho
    const subtotal = dados.itens.reduce((acc, item) => acc + item.subtotal, 0);

    // Gera um UUID único no celular para garantir que o pedido nunca duplique
    const uuidOffline = crypto.randomUUID();

    const novoPedido: PedidoOffline = {
      uuid_offline: uuidOffline,
      empresa_id: dados.empresa_id,
      cliente_id: dados.cliente_id,
      vendedor_id: dados.vendedor_id,
      origem: "vendedor_app",
      forma_pagamento: dados.forma_pagamento,
      subtotal_produtos: subtotal,
      valor_caucao_cascos: 0,
      taxa_entrega: 0,
      desconto: 0,
      valor_total: subtotal,
      observacoes: dados.observacoes,
      itens: dados.itens,
      sincronizado: false,
      criado_em: new Date().toISOString(),
    };

    // 1. Salva primeiro no IndexedDB local (garante que nunca se perde mesmo sem sinal)
    await localDB.fila_pedidos.put(novoPedido);

    // 2. Se o celular estiver online, dispara o envio imediato para o Supabase
    if (navigator.onLine) {
      const resultado = await syncService.enviarPedidosPendentes();
      return { sincronizadoNaHora: resultado.enviados > 0 };
    }

    return { sincronizadoNaHora: false };
  },
};
