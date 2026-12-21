import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import api from "./api";

export async function registrar(email, password, nick) {
  await createUserWithEmailAndPassword(auth, email, password);
  await api.post("/users/profile", { nick });
}

export const iniciarSesion = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const cerrarSesion = () => signOut(auth);