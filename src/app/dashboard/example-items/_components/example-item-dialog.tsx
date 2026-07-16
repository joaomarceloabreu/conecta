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
import type { ExampleItem } from "@/services/example-items.service";

import { ExampleItemForm } from "./example-item-form";

interface ExampleItemDialogProps {
  mode: "create" | "edit";
  item?: ExampleItem;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ExampleItemDialog({
  mode,
  item,
  open,
  onOpenChange,
}: ExampleItemDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;
  const setDialogOpen = isControlled ? onOpenChange! : setInternalOpen;

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {mode === "create" && (
        <DialogTrigger render={<Button />}>
          <Plus className="size-4" />
          Novo item
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Novo item" : "Editar item"}</DialogTitle>
        </DialogHeader>
        <ExampleItemForm
          mode={mode}
          item={item}
          onSuccess={() => setDialogOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
