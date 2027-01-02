interface EntradaEstoqueProdutoProps {
  quantidade: string;
  onQuantidadeChange: (valor: string) => void;
  modo: "unidade" | "fardo";
  onModoChange: (modo: "unidade" | "fardo") => void;
  fatorFardo: number;
}

export function EntradaEstoqueProduto({
  quantidade,
  onQuantidadeChange,
  modo,
  onModoChange,
  fatorFardo,
}: EntradaEstoqueProdutoProps) {
  const totalUnidades =
    modo === "fardo"
      ? Number(quantidade || 0) * fatorFardo
      : Number(quantidade || 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-gray-700">Estoque *</label>
        <div className="flex text-[11px] bg-gray-100 rounded-md p-0.5 border border-gray-200">
          <button
            type="button"
            onClick={() => onModoChange("unidade")}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
              modo === "unidade"
                ? "bg-white text-[#1E2738] font-bold shadow-xs"
                : "text-gray-500"
            }`}
          >
            Unid.
          </button>
          <button
            type="button"
            onClick={() => onModoChange("fardo")}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
              modo === "fardo"
                ? "bg-white text-[#FF7A00] font-bold shadow-xs"
                : "text-gray-500"
            }`}
          >
            Fardo ({fatorFardo})
          </button>
        </div>
      </div>

      <input
        type="number"
        required
        min="0"
        value={quantidade}
        onChange={(e) => onQuantidadeChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#FF7A00]"
      />

      {modo === "fardo" && Number(quantidade) > 0 && (
        <p className="text-[11px] text-[#FF7A00] font-medium mt-1">
          = {totalUnidades} unid. no estoque
        </p>
      )}
    </div>
  );
}
