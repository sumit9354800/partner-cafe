"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { slugify } from "@/lib/catalog";
import { saveProduct, deleteProduct, variantKey } from "@/services/catalog-admin";
import type { Diet } from "@/types";
import type { CategoryRecord, OptionGroup, Photo, ProductRecord } from "@/types/shop";
import { Field } from "@/components/shop/Field";
import { DietMark } from "@/components/shared/DietMark";
import { useToast } from "@/components/shop/Toaster";
import { Switch } from "@/components/admin/ui";
import { FormSection, SidePanel } from "@/components/admin/menu/Modal";
import { PhotoField } from "@/components/admin/menu/PhotoField";

type Mode = "single" | "halffull" | "custom";

const BADGES = ["", "Bestseller", "Spicy", "New", "Chef's special", "Must try"];
const HALF_FULL: OptionGroup = { id: "size", label: "Portion", values: ["Half", "Full"] };

function detectMode(p?: ProductRecord): Mode {
  if (!p || p.options.length === 0) return "single";
  if (p.options.length === 1 && p.options[0].values.join() === "Half,Full") return "halffull";
  return "custom";
}

/** Add or edit a menu item: photo, details, pricing (single, half/full or custom options), stock. */
export function ProductEditor({
  product,
  categories,
  defaultCategory,
  onClose,
}: {
  product?: ProductRecord;
  categories: CategoryRecord[];
  defaultCategory?: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? defaultCategory ?? categories[0]?.id ?? "");
  const [diet, setDiet] = useState<Diet | undefined>(product ? product.diet : "veg");
  const [description, setDescription] = useState(product?.description ?? "");
  const [tag, setTag] = useState(product?.tag ?? "");
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [photo, setPhoto] = useState<Photo | undefined>(product?.photo);
  const [available, setAvailable] = useState(product?.available ?? true);
  const [atOutlet, setAtOutlet] = useState(!!product?.priceNote && !product.variants.length);
  const [priceNote, setPriceNote] = useState(product?.priceNote ?? "At MRP · buy at outlet");
  const [mode, setMode] = useState<Mode>(detectMode(product));
  const [groups, setGroups] = useState<OptionGroup[]>(
    detectMode(product) === "custom" ? product!.options : [{ id: "opt1", label: "Style", values: [] }],
  );
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries((product?.variants ?? []).map((v) => [variantKey(product!.options, v.attrs), String(v.price)])),
  );
  const [error, setError] = useState<{ field?: string; message: string }>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const options: OptionGroup[] = useMemo(() => {
    if (mode === "single") return [];
    if (mode === "halffull") return [HALF_FULL];
    return groups.filter((g) => g.values.length > 0);
  }, [mode, groups]);

  const setPrice = (key: string, v: string) => setPrices((p) => ({ ...p, [key]: v.replace(/[^\d]/g, "").slice(0, 5) }));

  const save = async () => {
    if (busy) return;
    setBusy(true);
    const res = await saveProduct({
      id: product?.id,
      name,
      categoryId,
      diet,
      description,
      tag,
      badge,
      photo,
      available,
      options: atOutlet ? [] : options,
      prices: atOutlet ? {} : prices,
      priceNote: atOutlet ? priceNote : undefined,
    });
    setBusy(false);
    if (!res.ok) {
      setError({ field: res.field, message: res.error });
      return;
    }
    toast(product ? "Item updated" : "Item added");
    onClose();
  };

  const remove = () => {
    if (!product) return;
    if (!confirmDelete) return setConfirmDelete(true);
    onClose();
    void deleteProduct(product.id).then((res) =>
      toast(res.ok ? `${product.name} deleted` : res.error, res.ok ? "success" : "error"),
    );
  };

  const priceInput = (key: string, label: string) => (
    <label key={key} className="block">
      <span className="sr-only">{label} price</span>
      <span className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-sm text-muted">₹</span>
        <input
          inputMode="numeric"
          value={prices[key] ?? ""}
          onChange={(e) => setPrice(key, e.target.value)}
          placeholder="—"
          aria-label={`${label} price in rupees`}
          className="h-11 w-full rounded-xl border border-line bg-elevated pr-2 pl-7 text-sm tabular-nums outline-none focus:border-coral"
        />
      </span>
    </label>
  );

  return (
    <SidePanel
      title={product ? "Edit item" : "Add item"}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-coral px-7 font-display font-bold text-white hover:bg-coral-600 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {product ? "Save changes" : "Add item"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl px-5 font-semibold text-muted hover:text-white"
          >
            Cancel
          </button>
          {product && (
            <button
              type="button"
              onClick={remove}
              onBlur={() => setConfirmDelete(false)}
              className={cn(
                "ml-auto inline-flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-bold",
                confirmDelete ? "bg-nonveg text-white" : "text-nonveg hover:bg-nonveg/10",
              )}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {confirmDelete ? "Tap again to delete" : "Delete"}
            </button>
          )}
          {error && (
            <p role="alert" className="w-full rounded-xl bg-coral/10 px-4 py-2.5 text-sm font-semibold text-coral-300">
              {error.message}
            </p>
          )}
        </>
      }
    >
      <FormSection title="Photo" hint="Square photos look best. Uploads are compressed automatically.">
        <PhotoField value={photo} onChange={setPhoto} alt={name || "Menu item"} />
      </FormSection>

      <FormSection title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            className="sm:col-span-2"
            label="Item name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error?.field === "name" ? error.message : undefined}
          />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-muted">Category</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-elevated px-3 outline-none focus:border-coral"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-muted">Food type</span>
            <div role="radiogroup" aria-label="Food type" className="flex gap-2">
              {(
                [
                  ["veg", "Veg"],
                  ["non-veg", "Non-veg"],
                  [undefined, "None"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={diet === v}
                  onClick={() => setDiet(v)}
                  className={cn(
                    "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border text-sm font-semibold",
                    diet === v ? "border-coral bg-coral/10" : "border-line hover:border-white/30",
                  )}
                >
                  {v && <DietMark diet={v} />}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Field
            className="sm:col-span-2"
            textarea
            label="Description (optional)"
            value={description}
            maxLength={220}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Field
            label="Small label (optional)"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            hint="e.g. Shakes · Special"
          />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-muted">Badge</span>
            <select
              value={BADGES.includes(badge) ? badge : "__custom"}
              onChange={(e) => setBadge(e.target.value === "__custom" ? badge || "Offer" : e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-elevated px-3 outline-none focus:border-coral"
            >
              {BADGES.map((b) => (
                <option key={b} value={b}>
                  {b || "No badge"}
                </option>
              ))}
              <option value="__custom">Custom…</option>
            </select>
            {!BADGES.includes(badge) && (
              <input
                value={badge}
                onChange={(e) => setBadge(e.target.value.slice(0, 20))}
                aria-label="Custom badge text"
                className="mt-2 h-11 w-full rounded-xl border border-line bg-elevated px-3 text-sm outline-none focus:border-coral"
              />
            )}
          </label>
        </div>
      </FormSection>

      <FormSection title="Price" hint="Leave a price empty if that option isn't sold.">
        <label className="mb-4 flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={atOutlet}
            onChange={(e) => setAtOutlet(e.target.checked)}
            className="size-4 accent-[#ec4560]"
          />
          Sold only at the outlet (no online price)
        </label>
        {atOutlet ? (
          <Field
            label="Note shown instead of a price"
            value={priceNote}
            onChange={(e) => setPriceNote(e.target.value)}
          />
        ) : (
          <>
            <div role="radiogroup" aria-label="Pricing type" className="mb-4 grid grid-cols-3 gap-2">
              {(
                [
                  ["single", "One price"],
                  ["halffull", "Half / Full"],
                  ["custom", "Custom options"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-semibold",
                    mode === m ? "border-coral bg-coral/10" : "border-line hover:border-white/30",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === "custom" && (
              <div className="mb-4 space-y-3">
                {groups.map((g, gi) => (
                  <OptionGroupEditor
                    key={g.id}
                    group={g}
                    onChange={(ng) => setGroups((list) => list.map((x, i) => (i === gi ? ng : x)))}
                    onRemove={
                      groups.length > 1 ? () => setGroups((list) => list.filter((_, i) => i !== gi)) : undefined
                    }
                  />
                ))}
                {groups.length < 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      setGroups((list) => [
                        ...list,
                        { id: `opt${Date.now() % 100000}`, label: "Portion", values: ["Half", "Full"] },
                      ])
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-line px-4 py-2.5 text-sm font-semibold hover:border-coral"
                  >
                    <Plus className="size-4" aria-hidden="true" /> Add a second option (e.g. Portion)
                  </button>
                )}
              </div>
            )}

            <PriceGrid options={options} renderInput={priceInput} />
            {error?.field === "prices" && <p className="mt-2 text-sm text-coral-300">{error.message}</p>}
          </>
        )}
      </FormSection>

      <FormSection title="Stock">
        <div className="flex items-center justify-between rounded-xl border border-line p-4">
          <span>
            <span className="block font-semibold">{available ? "In stock" : "Sold out"}</span>
            <span className="text-xs text-muted">
              Turn off when it runs out. Customers will see &ldquo;Sold out&rdquo;.
            </span>
          </span>
          <Switch checked={available} onChange={setAvailable} label="In stock" />
        </div>
      </FormSection>
    </SidePanel>
  );
}

function OptionGroupEditor({
  group,
  onChange,
  onRemove,
}: {
  group: OptionGroup;
  onChange: (g: OptionGroup) => void;
  onRemove?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !group.values.includes(v)) onChange({ ...group, values: [...group.values, v] });
    setDraft("");
  };
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-center gap-2">
        <input
          value={group.label}
          onChange={(e) => onChange({ ...group, label: e.target.value })}
          aria-label="Option name"
          placeholder="Option name, e.g. Style"
          className="h-10 flex-1 rounded-lg border border-line bg-elevated px-3 text-sm font-semibold outline-none focus:border-coral"
        />
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove option"
            className="flex size-10 items-center justify-center rounded-lg text-nonveg hover:bg-nonveg/10"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {group.values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-elevated py-1 pr-1 pl-3 text-sm">
            {v}
            <button
              type="button"
              onClick={() => onChange({ ...group, values: group.values.filter((x) => x !== v) })}
              aria-label={`Remove ${v}`}
              className="flex size-6 items-center justify-center rounded-full hover:bg-line"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
        <span className="inline-flex items-center gap-1">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 30))}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                add();
              }
            }}
            placeholder="Add a choice"
            aria-label={`Add a choice to ${group.label}`}
            className="h-8 w-32 rounded-full border border-line bg-transparent px-3 text-sm outline-none focus:border-coral"
          />
          <button
            type="button"
            onClick={add}
            aria-label="Add choice"
            className="flex size-8 items-center justify-center rounded-full bg-coral text-white"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  );
}

/** Price inputs: one field, a row of fields, or a grid for two options. */
function PriceGrid({
  options,
  renderInput,
}: {
  options: OptionGroup[];
  renderInput: (key: string, label: string) => React.ReactNode;
}) {
  if (options.length === 0) return <div className="max-w-48">{renderInput("regular", "Price")}</div>;
  if (options.length === 1) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options[0].values.map((v) => (
          <div key={v}>
            <p className="mb-1 text-xs font-semibold text-muted">{v}</p>
            {renderInput(slugify(v), v)}
          </div>
        ))}
      </div>
    );
  }
  const [rows, cols] = options;
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full border-separate border-spacing-1.5 text-sm sm:border-spacing-2"
        // Room for the row labels plus about 5.5rem per price column; wider grids scroll sideways
        style={{ minWidth: `${4.5 + cols.values.length * 5.5}rem` }}
      >
        <thead>
          <tr>
            <th className="text-left text-xs font-semibold text-muted">
              {rows.label} \ {cols.label}
            </th>
            {cols.values.map((c) => (
              <th key={c} className="text-left text-xs font-semibold text-muted">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.values.map((r) => (
            <tr key={r}>
              <th scope="row" className="pr-2 text-left font-semibold whitespace-nowrap">
                {r}
              </th>
              {cols.values.map((c) => (
                <td key={c}>{renderInput(variantKey(options, { [rows.id]: r, [cols.id]: c }), `${r} ${c}`)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
