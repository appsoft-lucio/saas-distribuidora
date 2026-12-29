import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Login } from "./pages/Login";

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

function PainelAdminPlaceholder() {
  const { empresa, perfil, sair } = useAuth();
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-[#1E2738]">
            Painel Administrativo — {empresa?.nome_fantasia || "AppSoft"}
          </h1>
          <p className="text-sm text-gray-500">
            Logado como: {perfil?.nome} ({perfil?.papel})
          </p>
        </div>
        <button
          onClick={sair}
          className="px-4 py-2 bg-[#1E2738] text-white rounded-lg text-sm hover:opacity-90 cursor-pointer"
        >
          Sair
        </button>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin/*"
            element={
              <RotaProtegida>
                <PainelAdminPlaceholder />
              </RotaProtegida>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
