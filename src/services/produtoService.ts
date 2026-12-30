import { supabase } from "../lib/supabase";
import type { Produto, ProdutoEmbalagem } from "../types/database";

/**
 * Estende a interface do Produto para incluir o array de embalagens
 * (Unidade, Fardo, Caixa) retornado pelo relacionamento do Supabase.
 */
export interface ProdutoComEmbalagens extends Produto {
  produtos_embalagens: ProdutoEmbalagem[];
}

/**
 * Estrutura de cada embalagem enviada ao cadastrar um novo produto.
 */
export interface NovaEmbalagemInput {
  descricao: string;
  fator_conversao: number;
  preco_varejo: number;
  preco_atacado: number;
}

/**
 * Dados necessários para criar uma nova bebida e suas embalagens no banco.
 */
export interface NovoProdutoInput {
  empresa_id: string;
  nome: string;
  estoque_atual: number;
  disponivel_delivery: boolean;
  disponivel_b2b: boolean;
  embalagens: NovaEmbalagemInput[];
}

/**
 * Serviço responsável por todas as consultas e gravações de Produtos e Embalagens.
 * Evita repetir chamadas ao Supabase dentro das telas e componentes.
 */
export const produtoService = {
  /**
   * Lista todas as bebidas e suas embalagens de uma distribuidora específica.
   */
  async listarPorEmpresa(empresaId: string): Promise<ProdutoComEmbalagens[]> {
    const { data, error } = await supabase
      .from("produtos")
      .select("*, produtos_embalagens(*)")
      .eq("empresa_id", empresaId)
      .order("nome", { ascending: true });

    if (error) throw error;
    return (data as ProdutoComEmbalagens[]) || [];
  },

  /**
   * Cadastra o produto base (menor unidade) e em seguida grava todas as suas embalagens.
   */
  async criarComEmbalagens(dados: NovoProdutoInput): Promise<void> {
    // 1. Grava o produto principal na tabela `produtos`
    const { data: produtoCriado, error: errProd } = await supabase
      .from("produtos")
      .insert({
        empresa_id: dados.empresa_id,
        nome: dados.nome,
        estoque_atual: dados.estoque_atual,
        disponivel_delivery: dados.disponivel_delivery,
        disponivel_b2b: dados.disponivel_b2b,
      })
      .select("id")
      .single();

    if (errProd) throw errProd;

    // 2. Prepara o array de embalagens vinculadas ao ID do produto recém-criado
    const payloadEmbalagens = dados.embalagens.map((emb, idx) => ({
      empresa_id: dados.empresa_id,
      produto_id: produtoCriado.id,
      descricao: emb.descricao,
      fator_conversao: emb.fator_conversao,
      preco_varejo: emb.preco_varejo,
      preco_atacado: emb.preco_atacado,
      padrao_delivery: idx === 0,
      padrao_b2b: idx === dados.embalagens.length - 1,
    }));

    // 3. Insere todas as embalagens de uma só vez na tabela `produtos_embalagens`
    const { error: errEmb } = await supabase
      .from("produtos_embalagens")
      .insert(payloadEmbalagens);

    if (errEmb) throw errEmb;
  },
};
