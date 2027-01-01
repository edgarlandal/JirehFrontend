import { AuthLayout, RegisterForm, safeReturnPath } from "@/modules/auth/client";

export const metadata = { title: "Crear cuenta" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const next = safeReturnPath(
    typeof query.next === "string" ? query.next : null,
  );
  return (
    <AuthLayout
      title="Crea tu cuenta"
      description="Completa tus datos para empezar a trabajar con tus clientes."
    >
      <RegisterForm next={next} />
    </AuthLayout>
  );
}
