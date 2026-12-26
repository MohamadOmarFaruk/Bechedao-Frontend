"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  ImageOff,
  ImagePlus,
  Info,
  Loader2,
  Plus,
  Save,
  Send,
  Upload,
  X,
} from "lucide-react";
import {
  CONDITION_LABELS,
  DHAKA_LOCATIONS,
  LISTING_CONDITIONS,
  api,
  errorMessage,
  uploadImage,
  type Category,
  type Listing,
  type ListingCondition,
  type ListingDetails,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
  textareaClass,
} from "@/components/form-styles";

const MAX_IMAGES = 5;

export default function ListingForm({
  mode,
  listingId,
}: {
  mode: "create" | "edit";
  listingId?: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [initialStatus, setInitialStatus] = useState<string>("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<ListingCondition>("used");
  const [location, setLocation] = useState("Dhanmondi, Dhaka");
  const [categoryId, setCategoryId] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [catRes, listingRes] = await Promise.all([
        api<{ data: Category[] }>("/api/categories"),
        mode === "edit" && listingId
          ? api<{ data: ListingDetails }>(`/api/listings/${listingId}`)
          : Promise.resolve(null),
      ]);
      setCategories(catRes.data || []);
      if (listingRes?.data) {
        const listing: Listing = listingRes.data;
        setTitle(listing.title || "");
        setDescription(listing.description || "");
        setPrice(String(listing.price ?? ""));
        setCondition(listing.condition || "used");
        setLocation(listing.location || "");
        setCategoryId(listing.categoryId || listing.category?.id || "");
        setImages(Array.isArray(listing.images) ? listing.images.slice(0, MAX_IMAGES) : []);
        setInitialStatus(listing.status || "");
      }
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load the listing."));
    } finally {
      setLoading(false);
    }
  }, [mode, listingId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      toast.error("Image URL must start with http:// or https://");
      return;
    }
    if (images.includes(url)) {
      toast.error("That image is already added.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }
    setImages((prev) => [...prev, url]);
    setImageUrl("");
  };

  const handleFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const slots = MAX_IMAGES - images.length;
    if (slots <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} images.`);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (files.length > slots) {
      toast.error(`Only ${slots} more image${slots === 1 ? "" : "s"} can be added. Uploading the first ${slots}.`);
    }
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of files.slice(0, slots)) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name}: only JPG, PNG, WEBP or GIF images are allowed.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5 MB.`);
        continue;
      }
      try {
        const url = await uploadImage(file);
        uploaded.push(url);
      } catch (err) {
        toast.error(`${file.name}: ${errorMessage(err, "upload failed")}`);
      }
    }
    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded].slice(0, MAX_IMAGES));
      toast.success(`${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded.`);
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const numericPrice = Number(price);
    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 1 || numericPrice > 10_000_000) {
      setError("Price must be between 1 and 10,000,000 BDT.");
      return;
    }
    if (!categoryId) {
      setError("Choose a category for your listing.");
      return;
    }
    if (location.trim().length < 2) {
      setError("Enter the area where the item is located.");
      return;
    }
    if (images.length < 1) {
      setError("Add at least one photo of the item.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        condition,
        location: location.trim(),
        categoryId,
        images,
      };
      const res = await api<{ success: boolean; message?: string; data: Listing }>(
        mode === "edit" && listingId ? `/api/listings/${listingId}` : "/api/listings",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      toast.success(
        res.message ||
          (mode === "edit" ? "Listing updated." : "Listing submitted for review."),
      );
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      const message = errorMessage(err, "Could not save the listing.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-muted" />
        <div className="card-surface space-y-4 p-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="card-surface p-8 text-center">
        <AlertTriangle className="mx-auto size-8 text-destructive" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-foreground">{loadError}</p>
        <div className="mt-5 flex justify-center gap-2">
          <button type="button" onClick={loadData} className={secondaryButtonClass}>
            Try again
          </button>
          <Link href="/dashboard/seller/listings" className={primaryButtonClass}>
            Back to listings
          </Link>
        </div>
      </div>
    );
  }

  const isSold = mode === "edit" && initialStatus === "sold";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my listings
        </Link>
      </div>

      {isSold && (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          This listing has been sold and can no longer be edited.
        </div>
      )}

      {mode === "edit" && !isSold && initialStatus && initialStatus !== "pending" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-600/25 bg-amber-500/12 p-4 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Saving changes to a live listing sends it back to the admin review queue. It will be
            hidden from buyers until approved again.
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card-surface space-y-5 p-6">
            <h2 className="text-lg font-semibold text-foreground">Item details</h2>

            <div className="space-y-1.5">
              <label htmlFor="listing-title" className={labelClass}>
                Title <span className="text-destructive">*</span>
              </label>
              <input
                id="listing-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                placeholder="e.g. MacBook Air M1 8/256 — excellent condition"
                className={inputClass}
                disabled={isSold}
              />
              <p className="text-xs text-muted-foreground">Be specific: brand, model and key detail.</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="listing-description" className={labelClass}>
                Description <span className="text-destructive">*</span>
              </label>
              <textarea
                id="listing-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={5000}
                rows={7}
                placeholder="Describe the condition, age, what's included, any flaws, and why you're selling it."
                className={textareaClass}
                disabled={isSold}
              />
              <p className="text-xs text-muted-foreground">
                {description.length}/5000 characters · at least 10 required
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="listing-price" className={labelClass}>
                  Price (BDT) <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                    ৳
                  </span>
                  <input
                    id="listing-price"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={10_000_000}
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="25000"
                    className={`${inputClass} pl-8`}
                    disabled={isSold}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="listing-condition" className={labelClass}>
                  Condition <span className="text-destructive">*</span>
                </label>
                <select
                  id="listing-condition"
                  value={condition}
                  onChange={(event) => setCondition(event.target.value as ListingCondition)}
                  className={selectClass}
                  disabled={isSold}
                >
                  {LISTING_CONDITIONS.map((item) => (
                    <option key={item} value={item}>
                      {CONDITION_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="listing-category" className={labelClass}>
                  Category <span className="text-destructive">*</span>
                </label>
                <select
                  id="listing-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className={selectClass}
                  disabled={isSold}
                >
                  <option value="">Select a category…</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="listing-location" className={labelClass}>
                  Location <span className="text-destructive">*</span>
                </label>
                <input
                  id="listing-location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  list="bechedaw-locations"
                  maxLength={80}
                  placeholder="Area, city"
                  className={inputClass}
                  disabled={isSold}
                />
                <datalist id="bechedaw-locations">
                  {DHAKA_LOCATIONS.map((place) => (
                    <option key={place} value={place} />
                  ))}
                </datalist>
              </div>
            </div>
          </section>

          <section className="card-surface space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Photos</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Add 1–{MAX_IMAGES} clear photos. The first photo becomes the cover image.
                </p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                {images.length}/{MAX_IMAGES}
              </span>
            </div>

            {images.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((url, index) => (
                  <li
                    key={`${url}-${index}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Listing photo ${index + 1}`}
                      className="size-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute top-2 left-2 rounded-full bg-forest px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-marigold uppercase">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      disabled={isSold}
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-destructive disabled:opacity-50"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/25 px-4 py-10 text-center">
                <ImageOff className="size-7 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">No photos yet</p>
                <p className="text-xs text-muted-foreground">
                  Upload from your device or paste an image URL below.
                </p>
              </div>
            )}

            {!isSold && (
              <div className="space-y-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  className="sr-only"
                  onChange={(event) => handleFiles(event.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading || images.length >= MAX_IMAGES}
                  className={`${secondaryButtonClass} w-full`}
                >
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="size-4" aria-hidden="true" />
                  )}
                  {uploading
                    ? "Uploading photos…"
                    : images.length >= MAX_IMAGES
                      ? "Photo limit reached"
                      : "Upload photos from device"}
                </button>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <ImagePlus
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <label htmlFor="listing-image-url" className="sr-only">
                      Image URL
                    </label>
                    <input
                      id="listing-image-url"
                      value={imageUrl}
                      onChange={(event) => setImageUrl(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addImageUrl();
                        }
                      }}
                      placeholder="…or paste an https:// image URL"
                      className={`${inputClass} pl-9`}
                      disabled={images.length >= MAX_IMAGES}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addImageUrl}
                    disabled={!imageUrl.trim() || images.length >= MAX_IMAGES}
                    className={secondaryButtonClass}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add URL
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card-surface space-y-4 p-5 lg:sticky lg:top-24">
            <h2 className="text-base font-semibold text-foreground">Publishing</h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-marigold" />
                New and edited listings are reviewed by an admin before going live.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-marigold" />
                Buyers pay securely through Stripe in BDT; orders confirm once payment is verified.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-marigold" />
                You&apos;ll get a notification when an admin approves or rejects the listing.
              </li>
            </ul>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving || uploading || isSold}
              className={`${primaryButtonClass} w-full`}
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : mode === "edit" ? (
                <Save className="size-4" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              {saving
                ? "Saving…"
                : mode === "edit"
                  ? "Save changes"
                  : "Submit listing for review"}
            </button>
            <Link href="/dashboard/seller/listings" className={`${secondaryButtonClass} w-full`}>
              Cancel
            </Link>
          </div>
        </aside>
      </div>
    </form>
  );
}
