import { useEffect, useState } from "react";
import {
  RefreshCw,
  Wifi,
  WifiOff,
  ShoppingCart,
  Search,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { syncService } from "../../services/syncService";
import {
  vendedorService,
  type ProdutoOfflineComEmbalagens,
} from "../../services/vendedorService";
import { CardProdutoVendedor } from "../../components/vendedor/CardProdutoVendedor";
import {
  CarrinhoVendedorModal,
  type ItemCarrinhoVendedor,
} from "../../components/vendedor/CarrinhoVendedorModal";
import type { Cliente, FormaPagamento } from "../../types/database";

export function AppVendedor() {
  const { perfil, empresa, sair } = useAuth();

  const [online, setOnline] = useState(navigator.onLine);
  const [sincronizando, setSincronizando] = useState(false);
  const [pendentesSync, setPendentesSync] = useState(0);
  const [aviso, setAviso] = useState("");

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<ProdutoOfflineComEmbalagens[]>([]);
  const [clienteSelecionadoId, setClienteSelecionadoId] = useState("");
  const [buscaProduto, setBuscaProduto] = useState("");

  const [carrinho, setCarrinho] = useState<ItemCarrinhoVendedor[]>([]);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);

  async function carregarDadosLocais() {
    if (!perfil?.empresa_id) return;
    const [dados, qtdPendentes] = await Promise.all([
      vendedorService.carregarCatalogoEClientesOffline(perfil.empresa_id),
      vendedorService.contarPedidosPendentes(),
    ]);
    setClientes(dados.clientes);
    setProdutos(dados.produtos);
    setPendentesSync(qtdPendentes);
  }

  async function sincronizarAgora() {
    if (!perfil?.empresa_id || !navigator.onLine) return;
    setSincronizando(true);
    setAviso("");
    try {
      await syncService.enviarPedidosPendentes();
      await syncService.baixarDadosParaOffline(perfil.empresa_id);
      await carregarDadosLocais();
      setAviso("Catálogo e pedidos sincronizados com sucesso!");
    } catch {
      setAviso("Falha na sincronização. Continuando em modo offline.");
    } finally {
      setSincronizando(false);
    }
  }

  useEffect(() => {
    const ficarOnline = () => {
      setOnline(true);
      sincronizarAgora();
    };
    const ficarOffline = () => setOnline(false);

    window.addEventListener("online", ficarOnline);
    window.addEventListener("offline", ficarOffline);

    carregarDadosLocais().then(() => {
      if (navigator.onLine) sincronizarAgora();
    });

    return () => {
      window.removeEventListener("online", ficarOnline);
      window.removeEventListener("offline", ficarOffline);
    };
  }, [perfil?.empresa_id]);

  function alterarQuantidade(
    prod: ProdutoOfflineComEmbalagens,
    embId: string,
    embDesc: string,
    fator: number,
    precoAtacado: number,
    delta: number,
  ) {
    setCarrinho((atual) => {
      const existente = atual.find((i) => i.embalagem_id === embId);
      if (!existente && delta > 0) {
        return [
          ...atual,
          {
            produto_id: prod.id,
            produto_nome: prod.nome,
            embalagem_id: embId,
            embalagem_descricao: embDesc,
            fator_conversao: fator,
            preco_atacado: Number(precoAtacado),
            quantidade: 1,
          },
        ];
      }
      return atual
        .map((item) =>
          item.embalagem_id === embId
            ? { ...item, quantidade: item.quantidade + delta }
            : item,
        )
        .filter((item) => item.quantidade > 0);
    });
  }

  async function handleFinalizarPedido(
    formaPagamento: FormaPagamento,
    observacoes: string,
  ) {
    if (!perfil?.empresa_id || !perfil?.id || !clienteSelecionadoId) return;

    const { sincronizadoNaHora } =
      await vendedorService.registrarPedidoVendedor({
        empresa_id: perfil.empresa_id,
        cliente_id: clienteSelecionadoId,
        vendedor_id: perfil.id,
        forma_pagamento: formaPagamento,
        observacoes,
        itens: carrinho.map((item) => ({
          produto_id: item.produto_id,
          embalagem_id: item.embalagem_id,
          quantidade_embalagens: item.quantidade,
          fator_conversao_snapshot: item.fator_conversao,
          preco_unitario_embalagem: item.preco_atacado,
          subtotal: item.quantidade * item.preco_atacado,
          cascos_entregues_cliente: 0,
        })),
      });

    setCarrinho([]);
    setCarrinhoAberto(false);
    await carregarDadosLocais();

    setAviso(
      sincronizadoNaHora
        ? "Pedido enviado para a distribuidora com sucesso!"
        : "Sem internet: pedido salvo no aparelho e será enviado automaticamente!",
    );
  }

  const clienteAtual = clientes.find((c) => c.id === clienteSelecionadoId);
  const totalItensCarrinho = carrinho.reduce((acc, i) => acc + i.quantidade, 0);
  const totalValorCarrinho = carrinho.reduce(
    (acc, i) => acc + i.quantidade * i.preco_atacado,
    0,
  );
  const produtosFiltrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(buscaProduto.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-100 pb-24">
      <header className="bg-[#1E2738] text-white px-4 py-3.5 sticky top-0 z-20 shadow-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-[11px] text-gray-300 uppercase tracking-wider">
              {empresa?.nome_fantasia || "Força de Vendas"}
            </p>
            <h1 className="font-bold text-base">Olá, {perfil?.nome}</h1>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                online
                  ? "bg-green-500/20 text-green-300"
                  : "bg-red-500/20 text-red-300"
              }`}
            >
              {online ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              {online ? "Online" : "Offline"}
            </span>

            <button
              type="button"
              onClick={sincronizarAgora}
              disabled={sincronizando || !online}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer disabled:opacity-40"
            >
              <RefreshCw
                className={`w-4 h-4 ${sincronizando ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={sair}
              className="p-2 text-gray-300 hover:text-red-400 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-4">
        {pendentesSync > 0 && (
          <div className="p-3 bg-amber-50 border border-amber-300 text-amber-800 rounded-xl text-xs font-medium flex justify-between items-center">
            <span>
              {pendentesSync} pedido(s) salvo(s) offline aguardando sinal.
            </span>
            {online && (
              <button
                type="button"
                onClick={sincronizarAgora}
                className="underline font-bold cursor-pointer"
              >
                Enviar agora
              </button>
            )}
          </div>
        )}

        {aviso && (
          <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded-xl text-xs font-semibold">
            {aviso}
          </div>
        )}

        <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-200">
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
            1. Selecione o Cliente / Ponto de Venda *
          </label>
          <select
            value={clienteSelecionadoId}
            onChange={(e) => setClienteSelecionadoId(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-lg font-medium text-[#1E2738]"
          >
            <option value="">
              -- Escolha um cliente ({clientes.length}) --
            </option>
            {clientes.map((cli) => (
              <option key={cli.id} value={cli.id}>
                {cli.nome_fantasia || cli.nome_razao} ({cli.cpf_cnpj})
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar bebida no catálogo atacado..."
            value={buscaProduto}
            onChange={(e) => setBuscaProduto(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm"
          />
        </div>

        <div className="space-y-3">
          {produtosFiltrados.map((prod) => (
            <CardProdutoVendedor
              key={prod.id}
              produto={prod}
              carrinho={carrinho}
              onAlterarQuantidade={alterarQuantidade}
            />
          ))}
        </div>
      </main>

      {totalItensCarrinho > 0 && (
        <footer className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 p-4 shadow-lg z-30">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">
                {totalItensCarrinho} embalagem(ns)
              </p>
              <p className="text-lg font-extrabold text-[#1E2738]">
                R$ {totalValorCarrinho.toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              disabled={!clienteSelecionadoId}
              onClick={() => setCarrinhoAberto(true)}
              className="px-5 py-2.5 bg-[#FF7A00] hover:bg-[#e56d00] text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>
                {clienteSelecionadoId
                  ? "Revisar Pedido"
                  : "Selecione um Cliente"}
              </span>
            </button>
          </div>
        </footer>
      )}

      <CarrinhoVendedorModal
        aberto={carrinhoAberto}
        onFechar={() => setCarrinhoAberto(false)}
        clienteNome={
          clienteAtual?.nome_fantasia || clienteAtual?.nome_razao || ""
        }
        itens={carrinho}
        onRemoverItem={(embId) =>
          setCarrinho(carrinho.filter((i) => i.embalagem_id !== embId))
        }
        onFinalizarPedido={handleFinalizarPedido}
      />
    </div>
  );
}
