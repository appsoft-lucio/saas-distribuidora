import type { MembroEquipe } from "../../services/clienteService";

/**
 * Propriedades recebidas pelo bloco de condições comerciais B2B.
 * Isolar essa seção facilita a manutenção sem poluir o formulário principal.
 */
interface CondicoesComerciaisB2BProps {
  vendedores: MembroEquipe[];
  vendedorId: string;
  onVendedorChange: (id: string) => void;
  limiteCredito: string;
  onLimiteChange: (valor: string) => void;
  prazoDias: string;
  onPrazoChange: (dias: string) => void;
}

export function CondicoesComerciaisB2B({
  vendedores,
  vendedorId,
  onVendedorChange,
  limiteCredito,
  onLimiteChange,
  prazoDias,
  onPrazoChange,
}: CondicoesComerciaisB2BProps) {
  return (
    <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-200 space-y-3">
      <h3 className="text-xs font-bold uppercase text-[#FF7A00]">
        Condições Comerciais B2B (Atacado)
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {/* Seleção do representante que atende este bar/mercado */}
        <div className="sm:col-span-2">
          <label className="block text-xs text-gray-600 mb-1">
            Vendedor Responsável
          </label>
          <select
            value={vendedorId}
            onChange={(e) => onVendedorChange(e.target.value)}
            className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
          >
            <option value="">Sem vínculo fixo</option>
            {vendedores.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nome}
              </option>
            ))}
          </select>
        </div>

        {/* Limite financeiro aprovado para compras faturadas */}
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            Limite Crédito (R$)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={limiteCredito}
            onChange={(e) => onLimiteChange(e.target.value)}
            className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
          />
        </div>

        {/* Dias para vencimento do boleto (0 = somente à vista / Pix) */}
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            Prazo Boleto (Dias)
          </label>
          <input
            type="number"
            min="0"
            value={prazoDias}
            onChange={(e) => onPrazoChange(e.target.value)}
            className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
          />
        </div>
      </div>
    </div>
  );
}
