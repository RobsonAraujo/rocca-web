import type { Metadata } from "next"

import { LegalDocument, privacyPolicy } from "@/features/legal"

export const metadata: Metadata = {
  title: privacyPolicy.title,
  description: privacyPolicy.description,
}

export default function PrivacyPage() {
  return <LegalDocument document={privacyPolicy} />
}
