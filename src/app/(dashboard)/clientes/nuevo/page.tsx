import { PageHeader } from "@/components/ui/page-header";
import { CustomerForm } from "@/features/crm/customer-form";

export const metadata = { title: "Nuevo cliente" };
export default function NewCustomerPage() {
  return (
    <>
      <PageHeader
        title="Nuevo cliente"
        description="Registra los datos principales. Podrás completar el seguimiento desde su ficha."
      />
      <CustomerForm />
    </>
  );
}
