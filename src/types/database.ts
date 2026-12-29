/**
 * ============================================================================
 * TIPAGEM DO BANCO DE DADOS E ESTRUTURAS OFFLINE (AppSoft SaaS)
 * Espelha exatamente os enums e tabelas criados no PostgreSQL (Supabase).
 * ============================================================================
 */

/** Papéis de acesso permitidos na plataforma */
export type PapelUsuario =
  | "superadmin" // Equipe AppSoft (gestão de todas as distribuidoras)
  | "admin" // Dono ou gerente da distribuidora
  | "operador" // Equipe de expedição, caixa ou estoque
  | "vendedor" // Representante comercial na rua (Força de Vendas)
  | "entregador" // Motorista ou motoboy de entregas
  | "cliente"; // Consumidor final (B2C) ou Revendedor (B2B)

/** Canal por onde o pedido foi originado */
export type OrigemPedido =
  | "delivery_app" // Pedido feito pelo consumidor final no app/link
  | "b2b_portal" // Pedido feito pelo próprio dono de bar/mercado
  | "vendedor_app" // Pedido lançado pelo representante no app offline
  | "balcao_admin"; // Pedido lançado manualmente no escritório/balcão

/** Ciclo de vida operacional de um pedido */
export type StatusPedido =
  | "aguardando_aprovacao" // Recém-chegado, aguardando conferência
  | "em_separacao" // Equipe separando fardos/caixas no galpão
  | "saiu_para_entrega" // Em rota com o motorista/motoboy
  | "entregue" // Finalizado e recebido pelo cliente
  | "cancelado"; // Pedido cancelado (requer estorno manual se já baixou estoque)

/** Formas de pagamento aceitas pela distribuidora */
export type FormaPagamento =
  | "pix"
  | "cartao_credito"
  | "cartao_debito"
  | "dinheiro"
  | "boleto_prazo";

/** Representa uma distribuidora cliente do SaaS (Tenant) */
export interface Empresa {
  id: string;
  nome_fantasia: string;
  razao_social: string | null;
  cnpj: string;
  slug: string; // Identificador único na URL (/loja/:slug)
  logo_url: string | null; // Logo personalizada da distribuidora
  cor_primaria: string; // Cor principal White-Label (ex: #FF7A00)
  cor_secundaria: string; // Cor secundária White-Label (ex: #1E2738)
  telefone_whatsapp: string | null;
  taxa_entrega_padrao: number;
  pedido_minimo_delivery: number;
  ativo: boolean;
}

/** Produto base controlado sempre na menor unidade física (ex: 1 lata, 1 garrafa) */
export interface Produto {
  id: string;
  empresa_id: string;
  categoria_id: string | null;
  vasilhame_id: string | null; // Preenchido apenas se a bebida tiver casco retornável
  sku: string | null;
  codigo_barras: string | null;
  nome: string;
  descricao: string | null;
  imagem_url: string | null;
  estoque_atual: number; // Saldo sempre na menor unidade
  disponivel_delivery: boolean; // Exibe na vitrine B2C
  disponivel_b2b: boolean; // Exibe para vendedores e revendedores B2B
  ativo: boolean;
  atualizado_em: string; // Usado como referência para sincronização incremental
}

/** Formatos de venda de um produto (Unidade, Fardo c/ 12, Caixa c/ 24, Palete) */
export interface ProdutoEmbalagem {
  id: string;
  empresa_id: string;
  produto_id: string;
  descricao: string; // Ex: "Fardo c/ 12"
  fator_conversao: number; // Quantidade de unidades base baixadas do estoque
  preco_varejo: number; // Preço cobrado no Delivery (B2C)
  preco_atacado: number; // Preço cobrado na Revenda e Vendedores (B2B)
  padrao_delivery: boolean;
  padrao_b2b: boolean;
  ativo: boolean;
}

/** Cadastro unificado de Consumidores Finais (CPF) e Revendedores/Bares (CNPJ) */
export interface Cliente {
  id: string;
  empresa_id: string;
  tipo: "consumidor_final" | "revendedor_b2b";
  nome_razao: string;
  nome_fantasia: string | null;
  cpf_cnpj: string;
  telefone: string;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cidade: string | null;
  limite_credito: number; // Limite aprovado para compras a prazo (B2B)
  prazo_pagamento_dias: number; // Dias de faturamento no boleto (0 = à vista)
  desconto_fixo_percentual: number;
}

/** Estrutura de cada item dentro de um pedido salvo offline no Dexie */
export interface PedidoOfflineItem {
  produto_id: string;
  embalagem_id: string;
  quantidade_embalagens: number;
  fator_conversao_snapshot: number; // Congela o fator no momento da venda
  preco_unitario_embalagem: number; // Congela o preço cobrado na venda
  subtotal: number;
  cascos_entregues_cliente: number; // Quantos cascos vazios o cliente devolveu na troca
}

/** Estrutura do pedido armazenado localmente no IndexedDB antes de subir para nuvem */
export interface PedidoOffline {
  uuid_offline: string; // ID único gerado no celular para evitar duplicidade
  empresa_id: string;
  cliente_id: string;
  vendedor_id: string | null;
  origem: OrigemPedido;
  forma_pagamento: FormaPagamento;
  subtotal_produtos: number;
  valor_caucao_cascos: number;
  taxa_entrega: number;
  desconto: number;
  valor_total: number;
  observacoes?: string;
  itens: PedidoOfflineItem[];
  sincronizado: boolean; // false = pendente de envio | true = já enviado ao Supabase
  criado_em: string;
  erro_sync?: string; // Guarda eventual erro de envio para tentativa posterior
}
