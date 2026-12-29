import { supabase } from "../lib/supabase";
import { localDB } from "../lib/db";

/**
 * Serviço responsável pela sincronização bidirecional entre o banco na nuvem (Supabase)
 * e o banco local offline no aparelho do vendedor (Dexie / IndexedDB).
 */
export const syncService = {
  /**
   * 1. DOWNLOAD (Nuvem -> Celular):
   * Baixa o catálogo atualizado, embalagens (fardos/caixas) e carteira de clientes
   * da distribuidora para permitir consultas e vendas sem internet.
   */
  async baixarDadosParaOffline(empresaId: string) {
    // Busca os três conjuntos de dados em paralelo para ganhar velocidade
    const [resProdutos, resEmbalagens, resClientes] = await Promise.all([
      supabase
        .from("produtos")
        .select("*")
        .eq("empresa_id", empresaId)
        .eq("ativo", true),
      supabase
        .from("produtos_embalagens")
        .select("*")
        .eq("empresa_id", empresaId)
        .eq("ativo", true),
      supabase
        .from("clientes")
        .select("*")
        .eq("empresa_id", empresaId)
        .eq("ativo", true),
    ]);

    // Interrompe o processo se houver falha de rede ou permissão
    if (resProdutos.error) throw resProdutos.error;
    if (resEmbalagens.error) throw resEmbalagens.error;
    if (resClientes.error) throw resClientes.error;

    // Executa uma transação atômica no IndexedDB: limpa os dados antigos da empresa
    // e grava os novos de uma só vez, evitando catálogo incompleto caso o app feche
    await localDB.transaction(
      "rw",
      localDB.produtos,
      localDB.embalagens,
      localDB.clientes,
      async () => {
        await localDB.produtos.where("empresa_id").equals(empresaId).delete();
        await localDB.embalagens.where("empresa_id").equals(empresaId).delete();
        await localDB.clientes.where("empresa_id").equals(empresaId).delete();

        await localDB.produtos.bulkPut(resProdutos.data);
        await localDB.embalagens.bulkPut(resEmbalagens.data);
        await localDB.clientes.bulkPut(resClientes.data);
      },
    );
  },

  /**
   * 2. UPLOAD (Celular -> Nuvem):
   * Varre a fila local de pedidos criados offline e envia um por um para o Supabase.
   */
  async enviarPedidosPendentes() {
    // Se o dispositivo estiver sem internet, aborta silenciosamente
    if (!navigator.onLine) return { enviados: 0, falhas: 0 };

    // Filtra apenas os pedidos que ainda não foram confirmados no servidor
    const pendentes = await localDB.fila_pedidos
      .filter((p) => !p.sincronizado)
      .toArray();

    let enviados = 0;
    let falhas = 0;

    for (const pedido of pendentes) {
      try {
        // Passo A: Grava o cabeçalho do pedido.
        // O campo `uuid_offline` possui restrição UNIQUE no banco, garantindo
        // idempotência (nunca duplica o pedido mesmo se a conexão cair no meio).
        const { data: pedidoCriado, error: errPedido } = await supabase
          .from("pedidos")
          .insert({
            uuid_offline: pedido.uuid_offline,
            empresa_id: pedido.empresa_id,
            cliente_id: pedido.cliente_id,
            vendedor_id: pedido.vendedor_id,
            origem: pedido.origem,
            forma_pagamento: pedido.forma_pagamento,
            subtotal_produtos: pedido.subtotal_produtos,
            valor_caucao_cascos: pedido.valor_caucao_cascos,
            taxa_entrega: pedido.taxa_entrega,
            desconto: pedido.desconto,
            valor_total: pedido.valor_total,
            observacoes: pedido.observacoes,
          })
          .select("id")
          .single();

        if (errPedido) throw errPedido;

        // Passo B: Prepara e insere os itens do pedido.
        // Ao inserir aqui, o trigger `trg_baixar_estoque_ao_vender` do PostgreSQL
        // desconta automaticamente o estoque (quantidade * fator_conversao).
        const itensParaInserir = pedido.itens.map((item) => ({
          empresa_id: pedido.empresa_id,
          pedido_id: pedidoCriado.id,
          produto_id: item.produto_id,
          embalagem_id: item.embalagem_id,
          quantidade_embalagens: item.quantidade_embalagens,
          fator_conversao_snapshot: item.fator_conversao_snapshot,
          preco_unitario_embalagem: item.preco_unitario_embalagem,
          subtotal: item.subtotal,
          cascos_entregues_cliente: item.cascos_entregues_cliente,
        }));

        const { error: errItens } = await supabase
          .from("pedidos_itens")
          .insert(itensParaInserir);

        if (errItens) throw errItens;

        // Passo C: Marca o pedido local como sincronizado e limpa mensagens de erro antigas
        await localDB.fila_pedidos.update(pedido.uuid_offline, {
          sincronizado: true,
          erro_sync: undefined,
        });

        enviados++;
      } catch (err: unknown) {
        // Registra o motivo da falha no pedido local para diagnóstico, sem travar os próximos
        const mensagem =
          err instanceof Error ? err.message : "Erro desconhecido";
        await localDB.fila_pedidos.update(pedido.uuid_offline, {
          erro_sync: mensagem,
        });
        falhas++;
      }
    }

    return { enviados, falhas };
  },
};
