import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";

export default async function Home() {
  redirect((await cookies()).has(REFRESH_COOKIE) ? "/clientes" : "/login");
}
