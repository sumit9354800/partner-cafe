"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { deleteCategory, saveCategory } from "@/services/catalog-admin";
import type { CategoryRecord, Photo } from "@/types/shop";
import { Field } from "@/components/shop/Field";
import { useToast } from "@/components/shop/Toaster";
import { FormSection, SidePanel } from "@/components/admin/menu/Modal";
import { PhotoField } from "@/components/admin/menu/PhotoField";

/** Add / edit / delete a menu category. */
export function CategoryEditor({
  category,
  categories,
  itemCount,
  onClose,
}: {
  category?: CategoryRecord;
  categories: CategoryRecord[];
  itemCount: number;
  onClose: () => void;
}) {
  const toast = useToast();
  const [title, setTitle] = useState(category?.title ?? "");
  const [shortTitle, setShortTitle] = useState(category?.shortTitle ?? "");
  const [blurb, setBlurb] = useState(category?.blurb ?? "");
  const [photo, setPhoto] = useState<Photo | undefined>(category?.photo);
  const [error, setError] = useState<string>();
  const others = categories.filter((c) => c.id !== category?.id);
  const [moveTo, setMoveTo] = useState<string>(others[0]?.id ?? "delete");
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    const res = await saveCategory({ id: category?.id, title, shortTitle, blurb, photo });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(category ? "Category updated" : "Category added");
    onClose();
  };

  const remove = () => {
    if (!category) return;
    onClose();
    void deleteCategory(category.id, itemCount ? moveTo : "delete").then((res) =>
      toast(res.ok ? `${category.title} deleted` : res.error, res.ok ? "success" : "error"),
    );
  };

  return (
    <SidePanel
      title={category ? "Edit category" : "Add category"}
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
            {category ? "Save changes" : "Add category"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl px-5 font-semibold text-muted hover:text-white"
          >
            Cancel
          </button>
          {error && (
            <p role="alert" className="w-full text-sm font-semibold text-coral-300">
              {error}
            </p>
          )}
        </>
      }
    >
      <FormSection title="Photo" hint="Shown as the round category picture on the website.">
        <PhotoField value={photo} onChange={setPhoto} alt={title || "Category"} />
      </FormSection>
      <FormSection title="Details">
        <div className="grid gap-4">
          <Field
            label="Category name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            hint="e.g. Momos, Burgers, Shakes"
          />
          <Field
            label="Short name (optional)"
            value={shortTitle}
            onChange={(e) => setShortTitle(e.target.value)}
            hint="Used on small round icons. Defaults to the name."
          />
          <Field
            textarea
            label="One-line description (optional)"
            value={blurb}
            maxLength={160}
            onChange={(e) => setBlurb(e.target.value)}
          />
        </div>
      </FormSection>
      {category && (
        <FormSection title="Delete category">
          {!deleting ? (
            <button
              type="button"
              onClick={() => setDeleting(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-nonveg/50 px-4 py-2.5 text-sm font-semibold text-nonveg hover:bg-nonveg/10"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Delete this category
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border border-nonveg/50 p-4">
              {itemCount > 0 ? (
                <label className="block text-sm">
                  <span className="mb-1.5 block">
                    It has <b>{itemCount}</b> item{itemCount > 1 ? "s" : ""}. What should happen to them?
                  </span>
                  <select
                    value={moveTo}
                    onChange={(e) => setMoveTo(e.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-elevated px-3 outline-none focus:border-coral"
                  >
                    {others.map((c) => (
                      <option key={c.id} value={c.id}>
                        Move them to {c.title}
                      </option>
                    ))}
                    <option value="delete">Delete them too</option>
                  </select>
                </label>
              ) : (
                <p className="text-sm">This category is empty.</p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeleting(false)}
                  className="h-11 flex-1 rounded-xl border border-line text-sm font-semibold"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  onClick={remove}
                  className={cn("h-11 flex-1 rounded-xl bg-nonveg text-sm font-bold text-white")}
                >
                  Delete category
                </button>
              </div>
            </div>
          )}
        </FormSection>
      )}
    </SidePanel>
  );
}
