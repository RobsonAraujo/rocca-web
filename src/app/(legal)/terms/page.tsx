import type { Metadata } from "next"

import { LegalDocument, termsOfUse } from "@/features/legal"

export const metadata: Metadata = {
  title: termsOfUse.title,
  description: termsOfUse.description,
}

export default function TermsPage() {
  return <LegalDocument document={termsOfUse} />
}
