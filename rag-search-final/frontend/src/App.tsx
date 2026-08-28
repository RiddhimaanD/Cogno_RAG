import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { SearchPage } from "./pages/SearchPage";
import { Spinner } from "./components/ui/Spinner";
function ProtectedRoute({ children }: {
    children: ReactNode;
}) {
    const { user, loading } = useAuth();
    if (loading) {
        return (<div className="page">
        <div className="empty-state route-loading">
          <Spinner size={24}/>
        </div>
      </div>);
    }
    if (!user)
        return <Navigate to="/login" replace/>;
    return <>{children}</>;
}
export default function App() {
    return (<Routes>
      <Route path="/login" element={<LoginPage />}/>
      <Route path="/dashboard" element={<ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>}/>
      <Route path="/search" element={<ProtectedRoute>
            <SearchPage />
          </ProtectedRoute>}/>
      <Route path="/" element={<Navigate to="/search" replace/>}/>
      <Route path="*" element={<Navigate to="/search" replace/>}/>
    </Routes>);
}
