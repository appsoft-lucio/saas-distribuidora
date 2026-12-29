-- ============================================================================
-- 04. PEDIDOS, ITENS E AUTOMAÇÃO DE ESTOQUE
-- ============================================================================

CREATE TYPE public.origem_pedido AS ENUM ('delivery_app', 'b2b_portal', 'vendedor_app', 'balcao_admin');
CREATE TYPE public.status_pedido AS ENUM (
    'aguardando_aprovacao',
    'em_separacao',
    'saiu_para_entrega',
    'entregue',
    'cancelado'
);
CREATE TYPE public.forma_pagamento AS ENUM ('pix', 'cartao_credito', 'cartao_debito', 'dinheiro', 'boleto_prazo');

-- 1. Cabeçalho do Pedido
CREATE TABLE public.pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_pedido SERIAL, -- Número amigável sequencial
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
    vendedor_id UUID REFERENCES public.usuarios_perfis(id) ON DELETE SET NULL,
    entregador_id UUID REFERENCES public.usuarios_perfis(id) ON DELETE SET NULL,
    
    -- Controle de Sincronização Offline (Dexie -> Supabase)
    uuid_offline UUID UNIQUE, -- Evita duplicidade se o vendedor sincronizar 2x sem querer
    
    origem public.origem_pedido NOT NULL,
    status public.status_pedido NOT NULL DEFAULT 'aguardando_aprovacao',
    forma_pagamento public.forma_pagamento NOT NULL,
    troco_para NUMERIC(10, 2),
    
    -- Valores
    subtotal_produtos NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    valor_caucao_cascos NUMERIC(10, 2) NOT NULL DEFAULT 0.00, -- Se não entregou casco vazio na troca
    taxa_entrega NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    desconto NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    valor_total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    
    observacoes TEXT,
    endereco_entrega_snapshot JSONB, -- Congela o endereço no momento da compra
    
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Itens do Pedido
CREATE TABLE public.pedidos_itens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    pedido_id UUID NOT NULL REFERENCES public.pedidos(id) ON DELETE CASCADE,
    produto_id UUID NOT NULL REFERENCES public.produtos(id) ON DELETE RESTRICT,
    embalagem_id UUID NOT NULL REFERENCES public.produtos_embalagens(id) ON DELETE RESTRICT,
    
    quantidade_embalagens INTEGER NOT NULL,
    fator_conversao_snapshot INTEGER NOT NULL, -- Quantas unidades cada embalagem tinha na venda
    preco_unitario_embalagem NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    
    -- Controle de Cascos na Entrega
    cascos_entregues_cliente INTEGER DEFAULT 0 -- Quantos cascos vazios o cliente devolveu no ato
);

-- 3. Trigger para Baixar Estoque Automaticamente ao Inserir Item no Pedido
CREATE OR REPLACE FUNCTION public.fn_baixar_estoque_pedido()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.produtos
    SET estoque_atual = estoque_atual - (NEW.quantidade_embalagens * NEW.fator_conversao_snapshot),
        atualizado_em = NOW()
    WHERE id = NEW.produto_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_baixar_estoque_ao_vender
AFTER INSERT ON public.pedidos_itens
FOR EACH ROW
EXECUTE FUNCTION public.fn_baixar_estoque_pedido();
