import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import LanguageSelector from "./LanguageSelector";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Salon from "./pages/Salon";
import Memoria from "./pages/Memoria";
import CuatroEnLinea from "./pages/CuatroEnLinea";

export default function App() {
  return (
    <>
      <header>
        <LanguageSelector />
      </header>

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Salon />
            </ProtectedRoute>
          }
        />
        <Route
  path="/memoria"
  element={
    <ProtectedRoute>
      <Memoria />
    </ProtectedRoute>
  }
/>
        <Route
          path="/cuatro-en-linea"
          element={
            <ProtectedRoute>
              <CuatroEnLinea />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}