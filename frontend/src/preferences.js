import i18n from "./i18n";
import { auth } from "./firebase";
import api from "./api";

export async function guardarIdioma(code) {
  await i18n.changeLanguage(code);
  if (auth.currentUser) {
    try {
      await api.patch("/users/preferences", { language: code });
    } catch {
      // Si falla el backend, el idioma sigue activo en este navegador.
    }
  }
}

export async function cargarPreferencias() {
  try {
    const { data } = await api.get("/users/me");
    if (data.language) await i18n.changeLanguage(data.language);
  } catch {
    // El perfil puede no existir todavía (por ejemplo, justo al registrarse).
  }
}