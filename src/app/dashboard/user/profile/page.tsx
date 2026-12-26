"use client";

import PageHeader from "@/components/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function UserProfilePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="Profile"
        description="Keep your contact details up to date — sellers use them to arrange delivery after an order is confirmed."
      />
      <ProfileForm />
    </div>
  );
}
