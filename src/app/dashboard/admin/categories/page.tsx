"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  FolderTree,
  ImageOff,
  Pencil,
  PlusCircle,
  Power,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import { api, errorMessage, formatNumber, type Category } from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";

type FormState = {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
};

const EMPTY_FORM: FormState = { name: "", description: "", image: "", isActive: true };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ data: Category[] }>("/api/categories?all=true");
      setCategories(res.data || []);
    } catch (err) {
      setError(errorMessage(err, "Could not load categories."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
      isActive: category.isActive,
    });
    setFormOpen(true);
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const submitForm = async (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    if (name.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }
    const image = form.image.trim();
    if (image && !/^https?:\/\//i.test(image)) {
      toast.error("Image URL must start with http:// or https://.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name,
        description: form.description.trim(),
        image,
        isActive: form.isActive,
      };
      if (editing) {
        const res = await api<{ message?: string }>(`/api/categories/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success(res.message || "Category updated.");
      } else {
        const res = await api<{ message?: string }>("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(res.message || "Category created.");
      }
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save this category."));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (category: Category) => {
    setBusyId(category.id);
    try {
      const res = await api<{ message?: string }>(`/api/categories/${category.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      toast.success(
        res.message ||
          (category.isActive ? "Category deactivated." : "Category activated."),
      );
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update this category."));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusyId(toDelete.id);
    try {
      const res = await api<{ message?: string }>(`/api/categories/${toDelete.id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Category deleted.");
      setToDelete(null);
      if (editing?.id === toDelete.id) {
        setFormOpen(false);
        setEditing(null);
        setForm(EMPTY_FORM);
      }
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this category."));
    } finally {
      setBusyId(null);
    }
  };

  const deleteBusy = Boolean(toDelete && busyId === toDelete.id);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Categories"
        description="Organise the marketplace. Categories with listings attached can't be deleted — deactivate them instead so they stay visible on existing listings but are hidden from new ones."
        actions={
          <>
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className={secondaryButtonClass}
            >
              <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={formOpen && !editing ? closeForm : openCreate}
              className={primaryButtonClass}
            >
              {formOpen && !editing ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <PlusCircle className="size-4" aria-hidden="true" />
              )}
              {formOpen && !editing ? "Close form" : "Add category"}
            </button>
          </>
        }
      />

      {formOpen && (
        <div ref={formRef} className="card-surface mb-6 scroll-mt-24 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {editing ? `Edit "${editing.name}"` : "New category"}
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {editing
                  ? "Update the name, description, cover image or visibility."
                  : "Give buyers a clear shelf to browse. You can change everything later."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={submitForm} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="category-name" className={labelClass}>
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="category-name"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                required
                minLength={2}
                maxLength={60}
                placeholder="e.g. Electronics"
                className={inputClass}
              />
              <p className="text-xs text-muted-foreground">2–60 characters, must be unique.</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="category-image" className={labelClass}>
                Cover image URL <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input
                id="category-image"
                value={form.image}
                onChange={(event) => setForm((prev) => ({ ...prev, image: event.target.value }))}
                type="url"
                maxLength={2048}
                placeholder="https://images.unsplash.com/…"
                className={inputClass}
              />
              <p className="text-xs text-muted-foreground">Use a direct http(s) image link.</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="category-description" className={labelClass}>
                Description <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="category-description"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
                maxLength={500}
                rows={3}
                placeholder="What belongs in this category?"
                className={textareaClass}
              />
              <p className="text-xs text-muted-foreground">{form.description.length}/500 characters</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isActive: event.target.checked }))
                  }
                  className="size-4 accent-[var(--primary)]"
                />
                <span>
                  Active
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    (visible to sellers when they create listings)
                  </span>
                </span>
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className={secondaryButtonClass}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={primaryButtonClass}>
                  {saving
                    ? "Saving…"
                    : editing
                      ? "Save changes"
                      : "Create category"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {loading && !categories ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card-surface overflow-hidden">
              <Skeleton className="h-36 w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="mt-3 h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !categories ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : categories && categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          description="Create your first category so sellers can list items and buyers can browse by shelf."
          action={
            <button type="button" onClick={openCreate} className={primaryButtonClass}>
              <PlusCircle className="size-4" aria-hidden="true" />
              Add category
            </button>
          }
        />
      ) : categories ? (
        <div className={`grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
          {categories.map((category) => {
            const isBusy = busyId === category.id;
            return (
              <article key={category.id} className="card-surface flex flex-col overflow-hidden">
                <div className="relative h-36 w-full bg-secondary">
                  {category.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.image}
                      alt={category.name}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageOff className="size-6" aria-hidden="true" />
                    </span>
                  )}
                  <span className="absolute top-2.5 left-2.5">
                    <StatusBadge
                      label={category.isActive ? "Active" : "Inactive"}
                      tone={category.isActive ? "green" : "slate"}
                      dot
                      className="bg-card/90 backdrop-blur-sm"
                    />
                  </span>
                  {!category.isActive && (
                    <span className="absolute inset-0 bg-background/35" aria-hidden="true" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-foreground">{category.name}</h3>
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[0.7rem] font-semibold text-muted-foreground">
                      {formatNumber(category.listingCount)}{" "}
                      {category.listingCount === 1 ? "listing" : "listings"}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {category.description || "No description provided."}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      disabled={isBusy}
                      className={`${secondaryButtonClass} h-9 flex-1 px-3 text-xs`}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleActive(category)}
                      disabled={isBusy}
                      title={
                        category.isActive
                          ? "Hide this category from new listings"
                          : "Make this category available again"
                      }
                      className={`${secondaryButtonClass} h-9 px-3 text-xs`}
                    >
                      <Power className="size-3.5" aria-hidden="true" />
                      {category.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(category)}
                      disabled={isBusy}
                      aria-label={`Delete ${category.name}`}
                      title={
                        category.listingCount > 0
                          ? "Has listings attached — deactivate it instead"
                          : "Delete category"
                      }
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3 text-xs font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete "${toDelete?.name || "this category"}"?`}
        description={
          toDelete && toDelete.listingCount > 0
            ? `This category still has ${formatNumber(toDelete.listingCount)} listing${toDelete.listingCount === 1 ? "" : "s"} attached, so the server will refuse to delete it. Deactivate it instead to hide it from new listings while keeping existing ones intact.`
            : "This category will be permanently removed. Categories with no listings attached are deleted immediately."
        }
        confirmLabel="Delete category"
        tone="danger"
        loading={deleteBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleteBusy) setToDelete(null);
        }}
      />
    </div>
  );
}
