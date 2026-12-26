"use client";

import PageHeader from "@/components/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function SellerProfilePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Shop & profile"
        description="Update your shop name, business description and contact details. Buyers see your shop name and description on your listings."
      />
      <ProfileForm />
    </div>
  );
}
