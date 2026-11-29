import type { Metadata } from "next"

import { brokerageContent, ConnectBrokerage } from "@/features/brokerage"
import { getConnectBrokerageState } from "@/features/brokerage/server"

export const metadata: Metadata = {
  title: brokerageContent.connect.metadataTitle,
}

// Reads the session and the stored consent, so it streams in behind ./loading.tsx.
export default async function ConnectBrokeragePage() {
  return <ConnectBrokerage state={await getConnectBrokerageState()} />
}
