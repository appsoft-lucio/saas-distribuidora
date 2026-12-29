import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { mascaraCNPJ, mascaraTelefone } from "../../utils/mascaras";

interface ModalEmpresaProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvoComSucesso: () => void;
}

export function ModalEmpresa({
  aberto,
  onFechar,
  onSalvoComSucesso,
}: ModalEmpresaProps) {
  // Estados dos campos do formulário
  const [nomeFantasia, setNomeFantasia] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [slug, setSlug] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [corPrimaria, setCorPrimaria] = useState("#FF7A00");
  const [corSecundaria, setCorSecundaria] = useState("#1E2738");

  // Estados de carregamento e mensagem de erro
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  if (!aberto) return null;

  // Gera automaticamente o link amigável (/loja/nome-da-empresa)
  function handleNomeChange(valorDigitado: string) {
    setNomeFantasia(valorDigitado);
    const slugGerado = valorDigitado
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setSlug(slugGerado);
  }

  // Envia os dados da nova distribuidora para o Supabase
  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro("");

    const { error } = await supabase.from("empresas").insert({
      nome_fantasia: nomeFantasia,
      cnpj: cnpj,
      slug: slug,
      telefone_whatsapp: whatsapp || null,
      cor_primaria: corPrimaria,
      cor_secundaria: corSecundaria,
      ativo: true,
    });

    setSalvando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    // Limpa o formulário, atualiza a tela principal e fecha o modal
    setNomeFantasia("");
    setCnpj("");
    setSlug("");
    setWhatsapp("");
    onSalvoComSucesso();
    onFechar();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        {/* Cabeçalho do modal */}
        <div className="px-6 py-4 bg-[#1E2738] text-white flex items-center justify-between">
          <h2 className="text-lg font-bold">Nova Distribuidora Cliente</h2>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSalvar} className="p-6 space-y-4">
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {erro}
            </div>
          )}

          {/* Nome Fantasia */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Fantasia *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Distribuidora Vespasiano"
              value={nomeFantasia}
              onChange={(e) => handleNomeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
            />
          </div>

          {/* CNPJ e WhatsApp com máscaras automáticas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CNPJ *
              </label>
              <input
                type="text"
                required
                maxLength={18}
                placeholder="00.000.000/0001-00"
                value={cnpj}
                onChange={(e) => setCnpj(mascaraCNPJ(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                WhatsApp
              </label>
              <input
                type="text"
                maxLength={15}
                placeholder="(31) 99999-9999"
                value={whatsapp}
                onChange={(e) => setWhatsapp(mascaraTelefone(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          {/* Link Público (Slug) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Link do Delivery (Slug) *
            </label>
            <div className="flex items-center text-sm bg-gray-50 border border-gray-300 rounded-lg overflow-hidden">
              <span className="px-3 text-gray-500 bg-gray-100 py-2 border-r border-gray-300">
                /loja/
              </span>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="flex-1 px-3 py-2 bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {/* Cores White-Label */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Cor Primária (Botões)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={corPrimaria}
                  onChange={(e) => setCorPrimaria(e.target.value)}
                  className="h-9 w-12 rounded cursor-pointer border border-gray-300"
                />
                <span className="text-xs font-mono text-gray-600">
                  {corPrimaria}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Cor Secundária (Topo/Menu)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={corSecundaria}
                  onChange={(e) => setCorSecundaria(e.target.value)}
                  className="h-9 w-12 rounded cursor-pointer border border-gray-300"
                />
                <span className="text-xs font-mono text-gray-600">
                  {corSecundaria}
                </span>
              </div>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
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
              {salvando ? "Cadastrando..." : "Cadastrar Distribuidora"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
