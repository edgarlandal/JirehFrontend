import { AuthLayout, LoginForm, safeReturnPath } from "@/modules/auth/client";

export const metadata = { title: "Iniciar sesión" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      description="Ingresa con tu cuenta para continuar con tus clientes."
    >
      <LoginForm
        next={safeReturnPath(
          typeof query.next === "string" ? query.next : null,
        )}
        expired={query.expired === "1"}
        logoutWarning={query.logout === "local"}
        registered={query.registered === "1"}
        deleted={query.deleted === "1"}
      />
    </AuthLayout>
  );
}
