import { supabase } from "../lib/supabase";
import type { Empresa } from "../types/database";

/**
 * Dados necessários para cadastrar uma nova distribuidora cliente.
 */
export interface NovaEmpresaInput {
  nome_fantasia: string;
  cnpj: string;
  slug: string;
  telefone_whatsapp?: string | null;
  cor_primaria: string;
  cor_secundaria: string;
}

/**
 * Serviço responsável por todas as operações de banco da tabela `empresas`.
 * Mantém as telas (`pages` e `components`) livres de consultas SQL/Supabase diretas.
 */
export const empresaService = {
  /** Busca todas as distribuidoras cadastradas no SaaS */
  async listarTodas(): Promise<Empresa[]> {
    const { data, error } = await supabase
      .from("empresas")
      .select("*")
      .order("criado_em", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  /** Cadastra uma nova distribuidora cliente */
  async criar(dados: NovaEmpresaInput): Promise<void> {
    const { error } = await supabase.from("empresas").insert({
      ...dados,
      ativo: true,
    });

    if (error) throw error;
  },

  /** Ativa ou inativa uma distribuidora pelo ID */
  async alterarStatus(id: string, ativo: boolean): Promise<void> {
    const { error } = await supabase
      .from("empresas")
      .update({ ativo })
      .eq("id", id);

    if (error) throw error;
  },
};
