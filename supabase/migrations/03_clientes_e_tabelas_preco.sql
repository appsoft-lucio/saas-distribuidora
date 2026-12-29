-- ============================================================================
-- 03. CLIENTES (B2C E REVENDEDORES B2B) E SALDO DE VASILHAMES
-- ============================================================================

CREATE TYPE public.tipo_cliente AS ENUM ('consumidor_final', 'revendedor_b2b');

CREATE TABLE public.clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Se o cliente tiver login no app
    vendedor_responsavel_id UUID REFERENCES public.usuarios_perfis(id) ON DELETE SET NULL,
    
    tipo public.tipo_cliente NOT NULL DEFAULT 'consumidor_final',
    nome_razao TEXT NOT NULL,
    nome_fantasia TEXT,
    cpf_cnpj VARCHAR(18) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    
    -- Endereço Principal
    cep VARCHAR(10),
    logradouro TEXT,
    numero VARCHAR(20),
    complemento TEXT,
    bairro TEXT,
    cidade TEXT,
    uf CHAR(2),
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    
    -- Regras Comerciais B2B (Revendedores)
    limite_credito NUMERIC(10, 2) DEFAULT 0.00,
    prazo_pagamento_dias INTEGER DEFAULT 0, -- 0 = À vista / Pix
    desconto_fixo_percentual NUMERIC(5, 2) DEFAULT 0.00,
    
    ativo BOOLEAN DEFAULT true,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(empresa_id, cpf_cnpj)
);

-- Saldo de Vasilhames em posse de cada cliente (Comodato / Empréstimo)
CREATE TABLE public.clientes_saldo_vasilhames (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
    vasilhame_id UUID NOT NULL REFERENCES public.vasilhames(id) ON DELETE CASCADE,
    quantidade_em_posse INTEGER NOT NULL DEFAULT 0,
    atualizado_em TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(cliente_id, vasilhame_id)
);
