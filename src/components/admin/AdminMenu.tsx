"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Upload,
  CheckCheck,
} from "lucide-react";
import { MASCOT } from "@/data/images";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useCatalog, useStore } from "@/hooks/useShop";
import { catalogStore } from "@/services/stores";
import {
  duplicateProduct,
  exportCatalog,
  importCatalog,
  markAllAvailable,
  moveCategory,
  moveProduct,
  resetCatalog,
  setAvailability,
} from "@/services/catalog-admin";
import type { CategoryRecord, ProductRecord } from "@/types/shop";
import { DietMark } from "@/components/shared/DietMark";
import { AdminPageHeader, Switch } from "@/components/admin/ui";
import { ProductEditor } from "@/components/admin/menu/ProductEditor";
import { CategoryEditor } from "@/components/admin/menu/CategoryEditor";
import { useToast } from "@/components/shop/Toaster";

type Editing =
  | { kind: "product"; product?: ProductRecord; categoryId?: string }
  | { kind: "category"; category?: CategoryRecord }
  | null;

/** Menu CMS: categories, items, photos, prices and stock. */
export function AdminMenu() {
  const { categories, products } = useCatalog();
  const record = useStore(catalogStore);
  const toast = useToast();
  const [selected, setSelected] = useState<string>("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  /** Runs a menu change and shows a message (or the server's error). */
  const act = async (change: Promise<{ ok: boolean; error?: string }>, success?: string) => {
    const res = await change;
    if (!res.ok) toast(res.error ?? "Couldn't save that change.", "error");
    else if (success) toast(success);
  };

  const query = q.trim().toLowerCase();
  const visible = products.filter(
    (p) => (selected === "all" || p.categoryId === selected) && (!query || p.name.toLowerCase().includes(query)),
  );
  const soldOut = products.filter((p) => !p.available).length;
  const raw = (id: string) => record.products.find((p) => p.id === id);
  const count = (catId: string) => products.filter((p) => p.categoryId === catId).length;

  const download = () => {
    const blob = new Blob([exportCatalog()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `partners-cafe-menu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMenuOpen(false);
  };

  const upload = async (file?: File) => {
    if (!file) return;
    const res = await importCatalog(await file.text());
    toast(res.ok ? "Menu restored from backup" : res.error, res.ok ? "success" : "error");
    setMenuOpen(false);
  };

  return (
    <>
      <AdminPageHeader
        title="Menu"
        subtitle={`${products.length} items in ${categories.length} categories${soldOut ? ` · ${soldOut} sold out` : ""}`}
        actions={
          <div className="relative flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditing({ kind: "category" })}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:border-coral"
            >
              <Plus className="size-4" aria-hidden="true" /> Category
            </button>
            <button
              type="button"
              onClick={() => setEditing({ kind: "product", categoryId: selected === "all" ? undefined : selected })}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-coral px-5 text-sm font-bold text-white hover:bg-coral-600"
            >
              <Plus className="size-4" aria-hidden="true" /> Add item
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="More menu actions"
              className="flex size-11 items-center justify-center rounded-xl border border-line hover:border-coral"
            >
              <MoreHorizontal className="size-5" aria-hidden="true" />
            </button>
            {menuOpen && (
              <div className="absolute top-12 right-0 z-20 w-64 rounded-2xl border border-line bg-elevated p-2 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    void act(markAllAvailable(), "Everything is back in stock");
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-line"
                >
                  <CheckCheck className="size-4" aria-hidden="true" /> Mark all in stock
                </button>
                <button
                  type="button"
                  onClick={download}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-line"
                >
                  <Download className="size-4" aria-hidden="true" /> Download menu backup
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-line"
                >
                  <Upload className="size-4" aria-hidden="true" /> Restore from backup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirmReset) return setConfirmReset(true);
                    void act(resetCatalog(), "Menu reset to the original menu card");
                    setConfirmReset(false);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5",
                    confirmReset ? "bg-nonveg text-white" : "text-nonveg hover:bg-line",
                  )}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />{" "}
                  {confirmReset ? "Tap again to reset" : "Reset to original menu"}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => upload(e.target.files?.[0])}
                />
              </div>
            )}
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Categories */}
        <nav aria-label="Categories" className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <ul className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 min-[380px]:-mx-4 min-[380px]:px-4 sm:-mx-8 sm:px-8 xl:mx-0 xl:flex-col xl:gap-1 xl:overflow-visible xl:px-0">
            <li>
              <button
                type="button"
                onClick={() => setSelected("all")}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap",
                  selected === "all"
                    ? "bg-coral text-white"
                    : "border border-line text-muted hover:text-white xl:border-0",
                )}
              >
                All items <span className="opacity-70">{products.length}</span>
              </button>
            </li>
            {categories.map((c, i) => (
              <li key={c.id} className="group relative">
                <button
                  type="button"
                  onClick={() => setSelected(c.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold whitespace-nowrap xl:group-focus-within:pr-24 xl:group-hover:pr-24",
                    selected === c.id
                      ? "bg-coral text-white"
                      : "border border-line text-muted hover:text-white xl:border-0",
                  )}
                >
                  <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-elevated">
                    <Image
                      src={c.image?.src ?? MASCOT}
                      alt=""
                      fill
                      sizes="32px"
                      className={c.image ? "object-cover" : "object-contain p-1"}
                    />
                  </span>
                  <span className="flex-1 truncate">{c.shortTitle}</span>
                  <span className="opacity-70">{count(c.id)}</span>
                </button>
                <span className="absolute top-1/2 right-2 hidden -translate-y-1/2 gap-0.5 group-hover:flex group-focus-within:flex xl:flex-row max-xl:!hidden">
                  <button
                    type="button"
                    onClick={() => void act(moveCategory(c.id, -1))}
                    disabled={i === 0}
                    aria-label={`Move ${c.title} up`}
                    className="flex size-7 items-center justify-center rounded-lg bg-elevated disabled:opacity-30"
                  >
                    <ArrowUp className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void act(moveCategory(c.id, 1))}
                    disabled={i === categories.length - 1}
                    aria-label={`Move ${c.title} down`}
                    className="flex size-7 items-center justify-center rounded-lg bg-elevated disabled:opacity-30"
                  >
                    <ArrowDown className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({ kind: "category", category: record.categories.find((x) => x.id === c.id) })
                    }
                    aria-label={`Edit ${c.title}`}
                    className="flex size-7 items-center justify-center rounded-lg bg-elevated"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          {selected !== "all" && (
            <button
              type="button"
              onClick={() =>
                setEditing({ kind: "category", category: record.categories.find((x) => x.id === selected) })
              }
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-coral-300 hover:underline xl:hidden"
            >
              <Pencil className="size-3.5" aria-hidden="true" /> Edit this category
            </button>
          )}
        </nav>

        {/* Items */}
        <div className="min-w-0">
          <label className="relative mb-4 flex max-w-md items-center">
            <span className="sr-only">Search items</span>
            <Search className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search items"
              className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm outline-none placeholder:text-muted focus:border-coral"
            />
          </label>

          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center">
              <p className="font-semibold">No items here yet</p>
              <button
                type="button"
                onClick={() => setEditing({ kind: "product", categoryId: selected === "all" ? undefined : selected })}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-coral px-5 py-2.5 text-sm font-bold text-white"
              >
                <Plus className="size-4" aria-hidden="true" /> Add item
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {visible.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <li key={p.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-elevated sm:size-14">
                      <Image
                        src={p.image?.src ?? MASCOT}
                        alt=""
                        fill
                        sizes="56px"
                        className={p.image ? "object-cover" : "object-contain p-2 opacity-60"}
                        style={{ objectPosition: p.image?.position }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        {p.diet && <DietMark diet={p.diet} />}
                        <span className={cn("font-semibold", !p.available && "text-muted line-through")}>{p.name}</span>
                        {p.badge && (
                          <span className="rounded-md bg-coral px-2 py-0.5 text-[0.72rem] font-bold text-white uppercase">
                            {p.badge}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {selected === "all" && cat ? `${cat.shortTitle} · ` : ""}
                        {p.orderable
                          ? p.variants.length > 1
                            ? `${p.variants.length} options · from ${rupees(p.fromPrice)}`
                            : rupees(p.fromPrice)
                          : p.priceNote}
                      </span>
                    </span>
                    <span
                      className={cn("hidden text-xs font-semibold sm:block", p.available ? "text-veg" : "text-nonveg")}
                    >
                      {p.available ? "In stock" : "Sold out"}
                    </span>
                    <Switch
                      checked={p.available}
                      label={`${p.name} in stock`}
                      onChange={(v) => {
                        void act(setAvailability(p.id, v), v ? `${p.name} back in stock` : `${p.name} marked sold out`);
                      }}
                    />
                    <span className="flex items-center gap-1">
                      {selected !== "all" && (
                        <span className="hidden flex-col sm:flex">
                          <button
                            type="button"
                            onClick={() => void act(moveProduct(p.id, -1))}
                            aria-label={`Move ${p.name} up`}
                            className="flex size-6 items-center justify-center rounded text-muted hover:bg-elevated hover:text-white"
                          >
                            <ArrowUp className="size-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void act(moveProduct(p.id, 1))}
                            aria-label={`Move ${p.name} down`}
                            className="flex size-6 items-center justify-center rounded text-muted hover:bg-elevated hover:text-white"
                          >
                            <ArrowDown className="size-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          const copy = await duplicateProduct(p.id);
                          if (copy) {
                            toast("Item duplicated");
                            setEditing({ kind: "product", product: copy });
                          } else toast("Couldn't duplicate that item.", "error");
                        }}
                        aria-label={`Duplicate ${p.name}`}
                        className="hidden size-9 items-center justify-center rounded-lg border border-line hover:border-coral sm:flex"
                      >
                        <Copy className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing({ kind: "product", product: raw(p.id) })}
                        aria-label={`Edit ${p.name}`}
                        className="flex size-9 items-center justify-center rounded-lg border border-line hover:border-coral"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {editing?.kind === "product" && (
        <ProductEditor
          key={editing.product?.id ?? "new"}
          product={editing.product}
          categories={record.categories}
          defaultCategory={editing.categoryId}
          onClose={() => setEditing(null)}
        />
      )}
      {editing?.kind === "category" && (
        <CategoryEditor
          key={editing.category?.id ?? "new"}
          category={editing.category}
          categories={record.categories}
          itemCount={editing.category ? count(editing.category.id) : 0}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
