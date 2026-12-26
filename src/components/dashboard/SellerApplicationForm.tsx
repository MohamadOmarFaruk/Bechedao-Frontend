"use client";

import { useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  FileImage,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  errorMessage,
  uploadDocument,
  api,
  type SellerApplication,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";

export default function SellerApplicationForm({
  initialBusinessName = "",
  initialBusinessDescription = "",
  onSubmitted,
}: {
  initialBusinessName?: string;
  initialBusinessDescription?: string;
  onSubmitted?: () => void | Promise<void>;
}) {
  const [businessName, setBusinessName] = useState(initialBusinessName);
  const [businessDescription, setBusinessDescription] = useState(initialBusinessDescription);
  const [documentUrl, setDocumentUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a JPG, PNG, WEBP or GIF image of your document.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The document image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const url = await uploadDocument(file);
      setDocumentUrl(url);
      toast.success("Document uploaded.");
    } catch (err) {
      toast.error(errorMessage(err, "Document upload failed."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (businessName.trim().length < 2) {
      setError("Business name must be at least 2 characters.");
      return;
    }
    if (businessDescription.trim().length < 10) {
      setError("Please describe your business in at least 10 characters.");
      return;
    }
    if (!documentUrl) {
      setError("Upload a clear photo of your NID or supporting document.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<{ success: boolean; message?: string; data: SellerApplication }>(
        "/api/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            businessName: businessName.trim(),
            businessDescription: businessDescription.trim(),
            nidOrDocument: documentUrl,
          }),
        },
      );
      toast.success(res.message || "Seller application submitted for review.");
      await onSubmitted?.();
    } catch (err) {
      const message = errorMessage(err, "Could not submit your application.");
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface overflow-hidden" noValidate>
      <div className="flex items-start gap-3 border-b border-border bg-muted/40 px-6 py-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <BadgeCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Seller application</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Tell us about your shop and upload one clear photo of your NID or a supporting document.
          </p>
        </div>
      </div>

      <div className="space-y-5 p-6">
        <div className="space-y-1.5">
          <label htmlFor="seller-business-name" className={labelClass}>
            Business or shop name <span className="text-destructive">*</span>
          </label>
          <input
            id="seller-business-name"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            maxLength={100}
            placeholder="e.g. Dhanmondi Gadget House"
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="seller-business-description" className={labelClass}>
            What do you sell? <span className="text-destructive">*</span>
          </label>
          <textarea
            id="seller-business-description"
            value={businessDescription}
            onChange={(event) => setBusinessDescription(event.target.value)}
            maxLength={1000}
            rows={4}
            placeholder="Describe the pre-owned goods you plan to list, where you source them, and how you handle handover or delivery."
            className={textareaClass}
            required
          />
          <p className="text-xs text-muted-foreground">
            {businessDescription.length}/1000 characters · at least 10 required
          </p>
        </div>

        <div className="space-y-2">
          <span className={labelClass}>
            NID or supporting document <span className="text-destructive">*</span>
          </span>
          <input
            ref={fileRef}
            id="seller-document"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />

          {documentUrl ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
              <span className="block h-28 w-full overflow-hidden rounded-xl border border-border bg-secondary sm:w-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={documentUrl}
                  alt="Uploaded verification document"
                  className="size-full object-cover"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                  Document ready
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Only administrators can view this document for verification. Make sure the photo is
                  sharp and the details are readable.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className={secondaryButtonClass}
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="size-4" aria-hidden="true" />
                    )}
                    Replace image
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocumentUrl("")}
                    disabled={uploading}
                    className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/25 px-4 py-8 text-center transition hover:border-primary/50 hover:bg-accent/40 disabled:cursor-wait disabled:opacity-70"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                {uploading ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="size-5" aria-hidden="true" />
                )}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {uploading ? "Uploading document…" : "Click to upload a document photo"}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <FileImage className="size-3.5" aria-hidden="true" />
                JPG, PNG, WEBP or GIF · up to 5 MB
              </span>
            </button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-6 py-4">
        <p className="text-xs text-muted-foreground">
          Applications are usually reviewed within 1–2 business days.
        </p>
        <button type="submit" disabled={submitting || uploading} className={primaryButtonClass}>
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Submitting…" : "Submit application"}
        </button>
      </div>
    </form>
  );
}
