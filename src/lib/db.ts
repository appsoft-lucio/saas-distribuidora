import Dexie, { type Table } from "dexie";
import type {
  Produto,
  ProdutoEmbalagem,
  Cliente,
  PedidoOffline,
} from "../types/database";

/**
 * Banco de dados local (IndexedDB) gerenciado pelo Dexie.
 * Permite que o aplicativo do vendedor funcione 100% sem conexão com a internet.
 */
export class DistribuidoraDB extends Dexie {
  // Declaração das tabelas locais com tipagem estrita
  produtos!: Table<Produto, string>;
  embalagens!: Table<ProdutoEmbalagem, string>;
  clientes!: Table<Cliente, string>;
  fila_pedidos!: Table<PedidoOffline, string>;

  constructor() {
    // Nome do banco criado dentro do navegador/celular do usuário
    super("AppSoftDistribuidoraDB");

    // Definição do schema e dos campos indexados para buscas rápidas offline
    this.version(1).stores({
      produtos:
        "id, empresa_id, categoria_id, nome, codigo_barras, atualizado_em",
      embalagens: "id, empresa_id, produto_id",
      clientes: "id, empresa_id, cpf_cnpj, nome_razao, nome_fantasia",
      fila_pedidos:
        "uuid_offline, empresa_id, cliente_id, sincronizado, criado_em",
    });
  }
}

// Exporta uma instância única do banco local para uso nos serviços e telas
export const localDB = new DistribuidoraDB();
