import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import RegistroEntradas from "./pages/RegistroEntradas";
import StatsEntradas from "./pages/StatsEntradas";
import Users from "./pages/Users";
import AdminLayout from "./components/AdminLayout";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/dashboard" element={<AdminLayout />}>
        <Route index element={<StatsEntradas />} />
        <Route path="users" element={<Users />} />
        <Route path="statsEntradas" element={<StatsEntradas />} />
      </Route>

      <Route path="/registro-entradas">
        <Route index element={<RegistroEntradas />} />
      </Route>
    </Routes>
  );
}

export default App;
