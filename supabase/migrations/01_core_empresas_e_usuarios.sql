-- ============================================================================
-- 01. CORE: EMPRESAS (TENANTS) E USUÁRIOS
-- ============================================================================

-- Extensão para geração de UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela de Distribuidoras (Clientes da AppSoft)
CREATE TABLE public.empresas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome_fantasia TEXT NOT NULL,
    razao_social TEXT,
    cnpj VARCHAR(18) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL, -- Ex: 'distribuidora-central' (usado na URL /loja/:slug)
    
    -- Configurações White-Label (Identidade visual de cada cliente)
    logo_url TEXT,
    cor_primaria VARCHAR(7) DEFAULT '#FF7A00',   -- Laranja padrão AppSoft
    cor_secundaria VARCHAR(7) DEFAULT '#1E2738', -- Azul escuro padrão AppSoft
    
    -- Configurações de Operação e Delivery
    telefone_whatsapp VARCHAR(20),
    taxa_entrega_padrao NUMERIC(10, 2) DEFAULT 0.00,
    pedido_minimo_delivery NUMERIC(10, 2) DEFAULT 0.00,
    ativo BOOLEAN DEFAULT true,
    
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enum de Papéis no Sistema
CREATE TYPE public.papel_usuario AS ENUM (
    'superadmin',   -- Equipe AppSoft
    'admin',        -- Dono / Gerente da distribuidora
    'operador',     -- Expedição / Caixa / Estoque
    'vendedor',     -- Representante comercial (Força de vendas)
    'entregador',   -- Motorista / Motoboy
    'cliente'       -- Consumidor final (B2C) ou Revendedor (B2B)
);

-- 3. Perfis vinculados ao Supabase Auth (auth.users)
CREATE TABLE public.usuarios_perfis (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    telefone VARCHAR(20),
    papel public.papel_usuario NOT NULL DEFAULT 'cliente',
    comissao_percentual NUMERIC(5, 2) DEFAULT 0.00, -- Usado quando papel = 'vendedor'
    ativo BOOLEAN DEFAULT true,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.empresas IS 'Tenants do SaaS AppSoft. Cada linha representa uma distribuidora.';
COMMENT ON TABLE public.usuarios_perfis IS 'Extensão da tabela auth.users vinculando o usuário a uma distribuidora e função.';
