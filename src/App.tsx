import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Login } from "./pages/Login";
import { ProdutosAdmin } from "./pages/admin/Produtos";
import { SuperAdminEmpresas } from "./pages/superadmin/Empresas";
import { ClientesAdmin } from "./pages/admin/Clientes";
/**
 * Componente de proteção de rotas privadas.
 */
function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { user, carregando } = useAuth();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1E2738] text-white">
        Carregando sistema...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}

/**
 * Componente raiz da aplicação AppSoft SaaS.
 */
export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Painel Master da AppSoft (SuperAdmin) */}
          <Route
            path="/superadmin"
            element={
              <RotaProtegida>
                <SuperAdminEmpresas />
              </RotaProtegida>
            }
          />

          {/* Painel Administrativo da Distribuidora */}
          <Route
            path="/admin/produtos"
            element={
              <RotaProtegida>
                <ProdutosAdmin />
              </RotaProtegida>
            }
          />

          <Route
            path="/admin/*"
            element={<Navigate to="/admin/produtos" replace />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
          <Route
            path="/admin/clientes"
            element={
              <RotaProtegida>
                <ClientesAdmin />
              </RotaProtegida>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
