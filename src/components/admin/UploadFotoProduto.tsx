import { useRef, type ChangeEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

interface UploadFotoProdutoProps {
  previewUrl: string | null;
  onSelecionar: (arquivo: File) => void;
  onRemover: () => void;
}

export function UploadFotoProduto({
  previewUrl,
  onSelecionar,
  onRemover,
}: UploadFotoProdutoProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onSelecionar(file);
  }

  return (
    <div className="shrink-0">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Foto
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleChange}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative w-24 h-24 rounded-xl border border-gray-300 overflow-hidden group">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = "";
              onRemover();
            }}
            className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#FF7A00] flex flex-col items-center justify-center text-gray-400 hover:text-[#FF7A00] transition cursor-pointer"
        >
          <ImagePlus className="w-6 h-6 mb-1" />
          <span className="text-[11px] font-medium">Adicionar</span>
        </button>
      )}
    </div>
  );
}
