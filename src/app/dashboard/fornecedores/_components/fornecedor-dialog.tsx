"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Fornecedor } from "@/services/fornecedores.service";

import { FornecedorForm } from "./fornecedor-form";

interface FornecedorDialogProps {
  mode: "create" | "edit";
  item?: Fornecedor;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function FornecedorDialog({
  mode,
  item,
  open,
  onOpenChange,
}: FornecedorDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;
  const setDialogOpen = isControlled ? onOpenChange! : setInternalOpen;

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {mode === "create" && (
        <DialogTrigger render={<Button />}>
          <Plus className="size-4" />
          Novo fornecedor
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Novo fornecedor" : "Editar fornecedor"}
          </DialogTitle>
        </DialogHeader>
        <FornecedorForm
          mode={mode}
          item={item}
          onSuccess={() => setDialogOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
