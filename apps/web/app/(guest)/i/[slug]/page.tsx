import type { Metadata } from "next";
import { api } from "@/lib/api";
import { GuestInvitationClient } from "./GuestInvitationClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let title = "You're Invited · InviteStudio";
  let description = "Open your digital invitation and RSVP online.";

  try {
    const { invitation } = await api.guestInvitation(slug);
    const names = invitation.content.names.en || invitation.content.names.ta;
    title = invitation.title || (names ? `${names} — InviteStudio` : title);
    description = names
      ? `${names} invite you to celebrate. View ceremonies, venue map & RSVP.`
      : description;
  } catch {
    /* Password-protected or unpublished invitations intentionally use generic metadata */
  }

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      images: [
        {
          url: `/api/guest/${slug}/og.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default function GuestInvitationPage() {
  return <GuestInvitationClient />;
}
