import { createClient } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { Cliente } from "../types/database";

export interface NovoClienteInput {
  empresa_id: string;
  tipo: "consumidor_final" | "revendedor_b2b";
  nome_razao: string;
  nome_fantasia?: string | null;
  cpf_cnpj: string;
  telefone: string;
  vendedor_responsavel_id?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  limite_credito: number;
  prazo_pagamento_dias: number;
  desconto_fixo_percentual: number;
}

export interface MembroEquipe {
  id: string;
  nome: string;
  telefone: string | null;
  papel: string;
  comissao_percentual: number;
  ativo: boolean;
}

/**
 * Dados necessários para criar um novo membro da equipe com acesso ao sistema.
 */
export interface NovoMembroEquipeInput {
  empresa_id: string;
  nome: string;
  email: string;
  senha: string;
  telefone?: string | null;
  papel: "vendedor" | "operador" | "entregador";
  comissao_percentual: number;
}

export const clienteService = {
  async listarPorEmpresa(empresaId: string): Promise<Cliente[]> {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .eq("empresa_id", empresaId)
      .order("nome_razao", { ascending: true });

    if (error) throw error;
    return (data as Cliente[]) || [];
  },

  async criar(dados: NovoClienteInput): Promise<void> {
    const { error } = await supabase.from("clientes").insert({
      ...dados,
      ativo: true,
    });
    if (error) throw error;
  },

  async listarEquipe(empresaId: string): Promise<MembroEquipe[]> {
    const { data, error } = await supabase
      .from("usuarios_perfis")
      .select("id, nome, telefone, papel, comissao_percentual, ativo")
      .eq("empresa_id", empresaId)
      .in("papel", ["vendedor", "operador", "entregador"])
      .order("nome", { ascending: true });

    if (error) throw error;
    return (data as MembroEquipe[]) || [];
  },

  /**
   * Cria um novo usuário no Supabase Auth e grava seu perfil na distribuidora.
   * Usamos um cliente secundário sem persistência para NÃO deslogar o Admin atual.
   */
  async cadastrarMembroEquipe(dados: NovoMembroEquipeInput): Promise<void> {
    // 1. Cria uma instância temporária do Supabase que não salva sessão no navegador
    const supabaseTemp = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    // 2. Registra o e-mail e senha no sistema de autenticação do Supabase
    const { data: authData, error: authError } = await supabaseTemp.auth.signUp(
      {
        email: dados.email.trim().toLowerCase(),
        password: dados.senha,
      },
    );

    if (authError) throw authError;
    if (!authData.user)
      throw new Error("Não foi possível gerar o acesso do usuário.");

    // 3. Vincula o ID gerado à distribuidora na tabela `usuarios_perfis`
    const { error: perfilError } = await supabase
      .from("usuarios_perfis")
      .insert({
        id: authData.user.id,
        empresa_id: dados.empresa_id,
        nome: dados.nome,
        telefone: dados.telefone || null,
        papel: dados.papel,
        comissao_percentual: dados.comissao_percentual,
        ativo: true,
      });

    if (perfilError) throw perfilError;
  },
};
