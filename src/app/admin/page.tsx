import { redirect } from "next/navigation";

// O "painel" é o próprio site: logada, ele mostra os botões de editar e criar.
export default function AdminHome() {
  redirect("/");
}
