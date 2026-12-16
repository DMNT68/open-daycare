"use client";

import { useEffect, useMemo, useState } from "react";
import type { Child, CreateChildInput } from "@/app/lib/children-data";
import {
  addChildRecord,
  children as childrenStore,
  createChildRecord,
} from "@/app/lib/children-data";
import { feedData } from "@/app/lib/feed-data";
import { AddChildDialog } from "./add-child-dialog";
import { ChildCard } from "./child-card";
import { PlusIcon, SearchIcon } from "./icons";

type ChildrenDirectoryProps = {
  childList: Child[];
};

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function ChildrenDirectory({ childList }: ChildrenDirectoryProps) {
  const [query, setQuery] = useState("");
  const [directoryChildren, setDirectoryChildren] = useState<Child[]>(childList);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    setDirectoryChildren([...childrenStore]);
  }, []);

  const filteredChildren = useMemo(() => {
    const normalizedQuery = normalizeText(query);

    if (!normalizedQuery) {
      return directoryChildren;
    }

    return directoryChildren.filter((child) =>
      normalizeText(`${child.firstName} ${child.lastName}`).includes(
        normalizedQuery,
      ),
    );
  }, [directoryChildren, query]);

  function handleCreateChild(input: CreateChildInput) {
    const newChild = createChildRecord(input, directoryChildren);
    addChildRecord(newChild);
    setDirectoryChildren((currentChildren) => [...currentChildren, newChild]);
    setIsAddDialogOpen(false);
  }

  return (
    <>
      <div className="mb-[22px] flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
            GESTIÓN
          </div>
          <h1 className="font-display text-[30px] font-semibold text-[#3F362E]">
            Niños
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setIsAddDialogOpen(true)}
          className="flex shrink-0 items-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)] transition-opacity hover:opacity-95"
        >
          <PlusIcon />
          Agregar niño
        </button>
      </div>

      <label className="mb-[22px] flex items-center gap-[11px] rounded-[14px] border border-[#ECE0D0] bg-[#FFFDF9] px-4 py-3 transition-colors focus-within:border-[#F2A78E]">
        <SearchIcon className="shrink-0 text-[#B0A290]" />
        <span className="sr-only">Buscar niño</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar niño…"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
        />
      </label>

      <div className="mb-3.5 flex items-center gap-3">
        <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#3F362E]">
          {feedData.roomName.toUpperCase()}
        </span>
        <span className="text-[13px] text-[#A89A8B]">
          {directoryChildren.length} niños
        </span>
        <span className="h-px flex-1 bg-[#E7DAC8]" />
      </div>

      {filteredChildren.length > 0 ? (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filteredChildren.map((child) => (
            <ChildCard key={child.id} child={child} />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-dashed border-[#DBCDBA] bg-[#FFFDF9] px-6 py-12 text-center">
          <p className="text-[15.5px] text-[#4A4038]">
            No encontramos niños con ese nombre.
          </p>
          <p className="mt-1 text-sm text-[#A89A8B]">
            Probá con otro nombre o limpiá la búsqueda.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-5 inline-flex items-center justify-center rounded-xl border border-[#ECE0D0] bg-[#F6ECDF] px-4 py-2 text-sm font-extrabold text-[#6E6359] transition-colors hover:bg-[#EFE1D2]"
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      <AddChildDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onCreateChild={handleCreateChild}
      />
    </>
  );
}
