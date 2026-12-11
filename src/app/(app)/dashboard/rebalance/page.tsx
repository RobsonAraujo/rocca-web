import { redirect } from "next/navigation"

import { routes } from "@/config/routes"

// Rebalance moved into the Overview's check-up; old links land there.
export default function RebalanceRoute() {
  redirect(routes.dashboard)
}
