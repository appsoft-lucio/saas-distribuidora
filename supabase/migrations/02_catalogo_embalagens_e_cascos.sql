-- ============================================================================
-- 02. CATÁLOGO: PRODUTOS, EMBALAGENS (FARDOS/CAIXAS) E VASILHAMES (CASCOS)
-- ============================================================================

-- 1. Categorias (Cervejas, Refrigerantes, Destilados, Águas, Gelo, Carvão)
CREATE TABLE public.categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    ordem INTEGER DEFAULT 0,
    ativo BOOLEAN DEFAULT true
);

-- 2. Vasilhames / Cascos Retornáveis (Ex: Garrafa 600ml, Litrinho, Barril Chope 50L, Caixa Plástica)
CREATE TABLE public.vasilhames (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    valor_caucao NUMERIC(10, 2) NOT NULL DEFAULT 0.00, -- Valor cobrado caso o cliente não devolva o casco
    estoque_cheio INTEGER DEFAULT 0,
    estoque_vazio INTEGER DEFAULT 0,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Produto Base (Sempre controlado na MENOR UNIDADE DE ESTOQUE - ex: 1 lata ou 1 garrafa)
CREATE TABLE public.produtos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    categoria_id UUID REFERENCES public.categorias(id) ON DELETE SET NULL,
    vasilhame_id UUID REFERENCES public.vasilhames(id) ON DELETE SET NULL, -- Preencher se for retornável
    
    sku VARCHAR(50),
    codigo_barras VARCHAR(50),
    nome TEXT NOT NULL, -- Ex: 'Cerveja Pilsen 350ml'
    descricao TEXT,
    imagem_url TEXT,
    
    -- Estoque e Custos na unidade base
    estoque_atual INTEGER NOT NULL DEFAULT 0,
    estoque_minimo INTEGER DEFAULT 10,
    preco_custo NUMERIC(10, 2) DEFAULT 0.00,
    
    -- Visibilidade
    disponivel_delivery BOOLEAN DEFAULT true, -- Aparece no app B2C
    disponivel_b2b BOOLEAN DEFAULT true,      -- Aparece para vendedores e revendedores
    ativo BOOLEAN DEFAULT true,
    
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Embalagens de Venda (Unidade, Fardo 12un, Caixa 24un, Palete)
CREATE TABLE public.produtos_embalagens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    produto_id UUID NOT NULL REFERENCES public.produtos(id) ON DELETE CASCADE,
    
    descricao TEXT NOT NULL,               -- Ex: 'Unidade', 'Fardo c/ 12', 'Caixa c/ 24'
    fator_conversao INTEGER NOT NULL DEFAULT 1, -- Quanto baixa do estoque base (1, 12, 24)
    codigo_barras_embalagem VARCHAR(50),
    
    -- Preços por Canal de Venda
    preco_varejo NUMERIC(10, 2) NOT NULL,  -- Preço Delivery (Cliente Final)
    preco_atacado NUMERIC(10, 2) NOT NULL, -- Preço Revenda / Vendedor (B2B)
    
    padrao_delivery BOOLEAN DEFAULT false,
    padrao_b2b BOOLEAN DEFAULT true,
    ativo BOOLEAN DEFAULT true
);

COMMENT ON COLUMN public.produtos_embalagens.fator_conversao IS 'Multiplica a quantidade vendida para dar baixa correta no estoque_atual do produto base.';
