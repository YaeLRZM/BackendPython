import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import RegistroEntradas from "./pages/RegistroEntradas";
import StatsEntradas from "./pages/StatsEntradas";
import EntradaAceptada from "./pages/EntradaAceptada";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/registro-entradas">
        <Route index element={<RegistroEntradas />} />
        <Route path="entrada-aceptada" element={<EntradaAceptada />} />
      </Route>
      <Route path="/stats-entradas" element={<StatsEntradas />} />
    </Routes>
  );
}

export default App;
