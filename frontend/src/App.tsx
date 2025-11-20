import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import RegistroEntradas from "./pages/RegistroEntradas";
import StatsEntradas from "./pages/StatsEntradas";
import LoginRecomendaciones from "./pages/loginrecomendaciones";
import RecomendacionesPage from "./pages/RecomendacionesPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/RegistroEntradas" element={<RegistroEntradas />} />
      <Route path="/StatsEntradas" element={<StatsEntradas />} />
      <Route path="/loginrecomendaciones" element={<LoginRecomendaciones />} />
      <Route path="/RecomendacionesPage" element={<RecomendacionesPage />} />
    </Routes>
  );
}

export default App;
