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
};
