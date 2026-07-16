import { PackageSearch } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Visão geral"
        description="Ponto de partida do sistema de logística."
      />

      <Link href="/dashboard/example-items">
        <Card className="max-w-sm transition-colors hover:bg-accent">
          <CardHeader>
            <PackageSearch className="size-5 text-primary" />
            <CardTitle>Itens de exemplo</CardTitle>
            <CardDescription>
              Módulo de referência mostrando o padrão completo de CRUD
              (listagem, criação, edição e exclusão) usado neste projeto.
            </CardDescription>
          </CardHeader>
        </Card>
      </Link>
    </div>
  );
}
