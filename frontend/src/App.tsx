import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import RegistroEntradas from "./pages/RegistroEntradas";
import StatsEntradas from "./pages/StatsEntradas";
import Users from "./pages/Users";
import AdminLayout from "./components/AdminLayout";
import LoginPage from "./pages/LoginPage";
import RecomendacionesPage from "./pages/RecomendacionesPage";

function App() {
  return (
    <Routes>
      {/* 1. Ruta Raíz (Login original) */}
      <Route path="/" element={<Login />} />

      {/* 2. Rutas del Dashboard */}
      <Route path="/dashboard" element={<AdminLayout />}>
        <Route index element={<StatsEntradas />} />
        <Route path="users" element={<Users />} />
        <Route path="statsEntradas" element={<StatsEntradas />} />
      </Route>

      {/* 3. AQUI ESTABA EL ERROR 
          Eliminé las etiquetas <Routes> que rodeaban a estas dos líneas.
          Ahora son "hermanas" de las demás rutas.
      */}
      <Route path="/loginrecomendaciones" element={<LoginPage />} />
      <Route path="/RecomendacionesPage" element={<RecomendacionesPage />} />

      {/* 4. Rutas de Registro */}
      <Route path="/registro-entradas">
        <Route index element={<RegistroEntradas />} />
      </Route>
      
    </Routes>
  );
}

export default App;