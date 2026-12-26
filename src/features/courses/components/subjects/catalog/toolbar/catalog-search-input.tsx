"use client";

import { Input } from "@/shared/components/ui/input";
import { Search, X } from "lucide-react";
import { memo } from "react";

interface CatalogSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const CatalogSearchInput = memo(
  ({ value, onChange }: CatalogSearchInputProps) => (
    <div className="relative flex-1 sm:w-56 sm:flex-none">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar..."
        aria-label="Buscar cursos"
        className="h-8 bg-card pl-8 pr-7 text-xs"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpar busca"
          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  ),
);
