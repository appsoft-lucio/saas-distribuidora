import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  Users,
  RefreshCw,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import logoAppSoft from "../../assets/logo-appsoft-orange-semFundo.png";

interface AdminLayoutProps {
  children: ReactNode;
  titulo: string;
}

/**
 * Moldura principal do Painel Administrativo.
 * Gerencia a navegação lateral, exibição da marca da distribuidora (White-Label)
 * e assinatura visual da AppSoft no rodapé do menu.
 */
export function AdminLayout({ children, titulo }: AdminLayoutProps) {
  const { empresa, perfil, sair } = useAuth();
  const [menuAbertoMobile, setMenuAbertoMobile] = useState(false);

  // Itens de navegação do painel da distribuidora
  const linksMenu = [
    { to: "/admin/pedidos", label: "Pedidos em Tempo Real", icon: ShoppingBag },
    { to: "/admin/produtos", label: "Produtos & Fardos", icon: Package },
    { to: "/admin/vasilhames", label: "Vasilhames / Cascos", icon: RefreshCw },
    { to: "/admin/clientes", label: "Clientes & Revenda", icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Overlay escuro para fechar o menu no celular */}
      {menuAbertoMobile && (
        <div
          onClick={() => setMenuAbertoMobile(false)}
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
        />
      )}

      {/* Barra Lateral (Sidebar) - Usa a cor secundária (#1E2738 padrão) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#1E2738] text-white flex flex-col justify-between transition-transform duration-200 ${
          menuAbertoMobile
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Topo do Menu: Nome da Distribuidora (Tenant) */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-gray-400 block">
                Distribuidora
              </span>
              <h2 className="font-bold text-lg text-white truncate max-w-[180px]">
                {empresa?.nome_fantasia || "Painel Gestor"}
              </h2>
            </div>
            <button
              onClick={() => setMenuAbertoMobile(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Links de Navegação */}
          <nav className="p-4 space-y-1.5">
            {linksMenu.map((item) => {
              const Icone = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuAbertoMobile(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? "bg-[#FF7A00] text-white shadow-sm"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icone className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Rodapé da Sidebar: Usuário logado + Marca AppSoft */}
        <div className="p-4 border-t border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="truncate">
              <p className="text-sm font-medium text-white truncate">
                {perfil?.nome}
              </p>
              <p className="text-xs text-gray-400 capitalize">
                {perfil?.papel}
              </p>
            </div>
            <button
              onClick={sair}
              title="Sair do sistema"
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* Assinatura institucional da AppSoft */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-center opacity-80">
            <img src={logoAppSoft} alt="AppSoft" className="h-9" />
          </div>
        </div>
      </aside>

      {/* Área Principal de Conteúdo */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabeçalho Superior */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => setMenuAbertoMobile(true)}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-[#1E2738]">{titulo}</h1>
        </header>

        {/* Conteúdo Dinâmico da Página */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
