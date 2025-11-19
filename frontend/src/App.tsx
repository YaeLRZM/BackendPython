import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import RegistroEntradas from "./pages/RegistroEntradas";
import StatsEntradas from "./pages/StatsEntradas";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/RegistroEntradas" element={<RegistroEntradas />} />
      <Route path="/StatsEntradas" element={<StatsEntradas />} />
    </Routes>
  );
}

export default App;
