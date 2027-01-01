import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-6 py-24">
      <h1 className="text-2xl font-semibold">No encontramos esta página</h1>
      <p className="mt-3 mb-6 text-sm text-muted-foreground">
        Revisa la dirección o vuelve al listado de clientes.
      </p>
      <Button asChild>
        <Link href="/clientes">Ir a clientes</Link>
      </Button>
    </main>
  );
}
