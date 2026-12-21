import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import api from "./api";
import i18n from "./i18n";

export async function registrar(email, password, nick) {
  await createUserWithEmailAndPassword(auth, email, password);
  await api.post("/users/profile", {
    nick,
    language: i18n.resolvedLanguage,
  });
}

export const iniciarSesion = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const cerrarSesion = () => signOut(auth);