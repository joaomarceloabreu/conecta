"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center">
      <TriangleAlert className="size-8 text-destructive" />
      <p className="text-sm font-medium">Não foi possível carregar esta página</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        {error.message || "Verifique a conexão com o Supabase e tente novamente."}
      </p>
      <Button variant="outline" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
