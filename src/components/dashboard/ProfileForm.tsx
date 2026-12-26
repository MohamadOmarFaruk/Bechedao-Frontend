"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Save, ShieldCheck } from "lucide-react";
import Avatar from "@/components/Avatar";
import { useDashboardUser } from "@/components/dashboard/DashboardShell";
import { authClient } from "@/lib/auth-client";
import {
  ROLE_LABEL,
  api,
  errorMessage,
  uploadImage,
  type User,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";

export default function ProfileForm() {
  const { user, refreshUser } = useDashboardUser();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [image, setImage] = useState(user?.image || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(user?.businessDescription || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");
    setImage(user.image || "");
    setBusinessName(user.businessName || "");
    setBusinessDescription(user.businessDescription || "");
  }, [user]);

  if (!user) return null;
  const isSeller = user.role === "seller" || user.role === "admin";

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose a JPG, PNG, WEBP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImage(url);
      toast.success("Photo uploaded. Save changes to apply it.");
    } catch (err) {
      toast.error(errorMessage(err, "Photo upload failed."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, string> = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        image: image.trim(),
      };
      if (isSeller) {
        payload.businessName = businessName.trim();
        payload.businessDescription = businessDescription.trim();
      }
      const res = await api<{ success: boolean; message?: string; data: User }>(
        "/api/users/profile",
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );
      toast.success(res.message || "Profile updated.");
      await refreshUser();
      // Keep the Better Auth session (navbar name/photo) in sync with the profile.
      try {
        await authClient.updateUser({ name: payload.name, image: payload.image || "" });
      } catch {
        // Non-critical: the Express profile is already saved.
      }
    } catch (err) {
      const message = errorMessage(err, "Could not update your profile.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface overflow-hidden" noValidate>
      <div className="flex flex-col gap-5 border-b border-border bg-muted/30 p-6 sm:flex-row sm:items-center">
        <div className="relative w-fit">
          <Avatar src={image} name={name || user.name} className="size-20 text-xl" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            aria-label="Upload profile photo"
            className="absolute -right-1 -bottom-1 inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition hover:bg-primary/90 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-4" aria-hidden="true" />
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => handleImageUpload(event.target.files?.[0])}
          />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">{user.name || "Your profile"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {ROLE_LABEL[user.role] || user.role}
            </span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="text-xs font-semibold text-primary hover:underline disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "Change photo"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className={labelClass}>
            Full name <span className="text-destructive">*</span>
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            className={inputClass}
            autoComplete="name"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-email" className={labelClass}>
            Email address
          </label>
          <input id="profile-email" value={user.email} disabled className={inputClass} />
          <p className="text-xs text-muted-foreground">Email is used for sign-in and order updates.</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-phone" className={labelClass}>
            Phone number
          </label>
          <input
            id="profile-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={30}
            placeholder="+880 17XX XXXXXX"
            className={inputClass}
            autoComplete="tel"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-address" className={labelClass}>
            Delivery address / area
          </label>
          <input
            id="profile-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            maxLength={200}
            placeholder="House, road, area, city"
            className={inputClass}
            autoComplete="street-address"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="profile-image" className={labelClass}>
            Profile photo URL
          </label>
          <input
            id="profile-image"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            maxLength={2048}
            placeholder="https://… or upload a photo above"
            className={inputClass}
          />
        </div>

        {isSeller && (
          <>
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center gap-2 pt-1">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Shop details
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="profile-business" className={labelClass}>
                Business / shop name
              </label>
              <input
                id="profile-business"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                maxLength={100}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="profile-business-description" className={labelClass}>
                About your shop
              </label>
              <textarea
                id="profile-business-description"
                value={businessDescription}
                onChange={(event) => setBusinessDescription(event.target.value)}
                maxLength={1000}
                rows={3}
                className={textareaClass}
              />
            </div>
          </>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/40 px-6 py-4">
        <button
          type="button"
          onClick={() => {
            setName(user.name || "");
            setPhone(user.phone || "");
            setAddress(user.address || "");
            setImage(user.image || "");
            setBusinessName(user.businessName || "");
            setBusinessDescription(user.businessDescription || "");
            setError(null);
          }}
          disabled={saving}
          className={secondaryButtonClass}
        >
          Reset
        </button>
        <button type="submit" disabled={saving || uploading} className={primaryButtonClass}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
