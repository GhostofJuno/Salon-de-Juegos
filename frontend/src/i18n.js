import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  es: {
    translation: {
      login: "Iniciar sesión",
      register: "Crear cuenta",
      email: "Correo",
      password: "Contraseña",
      nick: "Nick",
      logout: "Cerrar sesión",
      noAccount: "¿No tienes cuenta?",
      hasAccount: "¿Ya tienes cuenta?",
      welcome: "Bienvenido al Salón de Juegos",
      level: "Nivel",
      points: "Puntos",
      errors: {
        "auth/email-already-in-use": "Ese correo ya está registrado.",
        "auth/invalid-credential": "Correo o contraseña incorrectos.",
        "auth/invalid-email": "El correo no tiene un formato válido.",
        "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
        nick_invalido: "El nick debe tener entre 3 y 20 caracteres.",
        perfil_existente: "Este usuario ya tiene un perfil creado.",
        default: "Ocurrió un error. Intenta de nuevo.",
      },
    },
  },
  en: {
    translation: {
      login: "Log in",
      register: "Create account",
      email: "Email",
      password: "Password",
      nick: "Nick",
      logout: "Log out",
      noAccount: "Don't have an account?",
      hasAccount: "Already have an account?",
      welcome: "Welcome to the Game Room",
      level: "Level",
      points: "Points",
      errors: {
        "auth/email-already-in-use": "This email is already in use.",
        "auth/invalid-credential": "Invalid email or password.",
        "auth/invalid-email": "Invalid email format.",
        "auth/weak-password": "Password must be at least 6 characters.",
        nick_invalido: "Nick must be between 3 and 20 characters.",
        perfil_existente: "This user already has a profile.",
        default: "An error occurred. Please try again.",
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "es",
  fallbackLng: "es",
  interpolation: { escapeValue: false },
});

export default i18n;