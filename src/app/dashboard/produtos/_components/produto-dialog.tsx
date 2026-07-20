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
import type { Produto } from "@/services/produtos.service";

import { ProdutoForm } from "./produto-form";

interface ProdutoDialogProps {
  mode: "create" | "edit";
  item?: Produto;
  categoryOptions: string[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ProdutoDialog({
  mode,
  item,
  categoryOptions,
  open,
  onOpenChange,
}: ProdutoDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;
  const setDialogOpen = isControlled ? onOpenChange! : setInternalOpen;

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {mode === "create" && (
        <DialogTrigger render={<Button />}>
          <Plus className="size-4" />
          Novo produto
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Novo produto" : "Editar produto"}
          </DialogTitle>
        </DialogHeader>
        <ProdutoForm
          mode={mode}
          item={item}
          categoryOptions={categoryOptions}
          onSuccess={() => setDialogOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
