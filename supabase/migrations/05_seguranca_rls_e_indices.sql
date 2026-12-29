-- ============================================================================
-- 05. SEGURANÇA MULTI-TENANT (ROW LEVEL SECURITY) E ÍNDICES
-- ============================================================================

-- Função auxiliar para pegar a empresa_id do usuário logado
CREATE OR REPLACE FUNCTION public.get_minha_empresa_id()
RETURNS UUID AS $$
    SELECT empresa_id FROM public.usuarios_perfis WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vasilhames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos_embalagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes_saldo_vasilhames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos_itens ENABLE ROW LEVEL SECURITY;

-- Política Padrão de Isolamento por Tenant (Aplicada às tabelas operacionais)
CREATE POLICY "Isolamento por empresa - Categorias" ON public.categorias
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Vasilhames" ON public.vasilhames
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Produtos" ON public.produtos
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Embalagens" ON public.produtos_embalagens
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Clientes" ON public.clientes
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Saldo Vasilhames" ON public.clientes_saldo_vasilhames
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Pedidos" ON public.pedidos
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

CREATE POLICY "Isolamento por empresa - Itens Pedido" ON public.pedidos_itens
    FOR ALL USING (empresa_id = public.get_minha_empresa_id());

-- Leitura pública da vitrine Delivery (para clientes navegarem antes do login)
CREATE POLICY "Vitrine publica empresas" ON public.empresas
    FOR SELECT USING (ativo = true);

CREATE POLICY "Vitrine publica produtos delivery" ON public.produtos
    FOR SELECT USING (ativo = true AND disponivel_delivery = true);

-- ============================================================================
-- ÍNDICES DE PERFORMANCE (Essenciais para Sync Offline e Painel Realtime)
-- ============================================================================
CREATE INDEX idx_produtos_empresa_atualizado ON public.produtos(empresa_id, atualizado_em);
CREATE INDEX idx_clientes_empresa_vendedor ON public.clientes(empresa_id, vendedor_responsavel_id);
CREATE INDEX idx_pedidos_empresa_status ON public.pedidos(empresa_id, status, criado_em DESC);
CREATE INDEX idx_pedidos_uuid_offline ON public.pedidos(uuid_offline);

