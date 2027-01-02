import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  clienteService,
  type MembroEquipe,
} from "../../services/clienteService";
import { mascaraCpfCnpj, mascaraTelefone } from "../../utils/mascaras";

interface ModalClienteProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvoComSucesso: () => void;
  vendedores: MembroEquipe[];
}

export function ModalCliente({
  aberto,
  onFechar,
  onSalvoComSucesso,
  vendedores,
}: ModalClienteProps) {
  const { perfil } = useAuth();

  const [tipo, setTipo] = useState<"revendedor_b2b" | "consumidor_final">(
    "revendedor_b2b",
  );
  const [nomeRazao, setNomeRazao] = useState("");
  const [nomeFantasia, setNomeFantasia] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [telefone, setTelefone] = useState("");
  const [vendedorId, setVendedorId] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [numero, setNumero] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("Vespasiano");
  const [limiteCredito, setLimiteCredito] = useState("0");
  const [prazoDias, setPrazoDias] = useState("0");
  const [descontoFixo, setDescontoFixo] = useState("0");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  if (!aberto) return null;

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    if (!perfil?.empresa_id) return;

    setSalvando(true);
    setErro("");

    try {
      await clienteService.criar({
        empresa_id: perfil.empresa_id,
        tipo,
        nome_razao: nomeRazao,
        nome_fantasia: nomeFantasia || null,
        cpf_cnpj: cpfCnpj,
        telefone,
        vendedor_responsavel_id: vendedorId || null,
        logradouro: logradouro || null,
        numero: numero || null,
        bairro: bairro || null,
        cidade: cidade || null,
        limite_credito: Number(limiteCredito.replace(",", ".")) || 0,
        prazo_pagamento_dias: Number(prazoDias) || 0,
        desconto_fixo_percentual: Number(descontoFixo.replace(",", ".")) || 0,
      });

      setNomeRazao("");
      setNomeFantasia("");
      setCpfCnpj("");
      setTelefone("");
      onSalvoComSucesso();
      onFechar();
    } catch (err: unknown) {
      setErro(
        err instanceof Error ? err.message : "Erro ao cadastrar cliente.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E2738] text-white flex items-center justify-between">
          <h2 className="text-lg font-bold">Cadastrar Cliente / Revendedor</h2>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-6 overflow-y-auto space-y-4">
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
              {erro}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTipo("revendedor_b2b")}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold cursor-pointer ${
                tipo === "revendedor_b2b"
                  ? "border-[#FF7A00] bg-orange-50 text-[#FF7A00]"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              Revendedor B2B (Bar / Mercado)
            </button>
            <button
              type="button"
              onClick={() => setTipo("consumidor_final")}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold cursor-pointer ${
                tipo === "consumidor_final"
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              Consumidor Final (Delivery)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {tipo === "revendedor_b2b"
                  ? "Razão Social *"
                  : "Nome Completo *"}
              </label>
              <input
                type="text"
                required
                value={nomeRazao}
                onChange={(e) => setNomeRazao(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {tipo === "revendedor_b2b" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome Fantasia (Ponto)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bar do Zé"
                  value={nomeFantasia}
                  onChange={(e) => setNomeFantasia(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {tipo === "revendedor_b2b" ? "CNPJ *" : "CPF *"}
              </label>
              <input
                type="text"
                required
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(mascaraCpfCnpj(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                WhatsApp / Telefone *
              </label>
              <input
                type="text"
                required
                value={telefone}
                onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6">
              <label className="block text-xs text-gray-600 mb-1">
                Rua / Avenida
              </label>
              <input
                type="text"
                value={logradouro}
                onChange={(e) => setLogradouro(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-600 mb-1">Nº</label>
              <input
                type="text"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div className="col-span-4">
              <label className="block text-xs text-gray-600 mb-1">Bairro</label>
              <input
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          {tipo === "revendedor_b2b" && (
            <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-200 space-y-3">
              <h3 className="text-xs font-bold uppercase text-[#FF7A00]">
                Condições Comerciais B2B
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-600 mb-1">
                    Vendedor Responsável
                  </label>
                  <select
                    value={vendedorId}
                    onChange={(e) => setVendedorId(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg"
                  >
                    <option value="">Sem vínculo fixo</option>
                    {vendedores.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Limite Crédito (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={limiteCredito}
                    onChange={(e) => setLimiteCredito(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Prazo Boleto (Dias)
                  </label>
                  <input
                    type="number"
                    value={prazoDias}
                    onChange={(e) => setPrazoDias(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-white border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#FF7A00] hover:bg-[#e56d00] rounded-lg cursor-pointer disabled:opacity-50"
            >
              {salvando ? "Salvando..." : "Salvar Cadastro"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
