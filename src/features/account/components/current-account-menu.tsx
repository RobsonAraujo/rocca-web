import "server-only"

import { getCurrentAccount } from "../current-account"

import { AccountMenu } from "./account-menu"

/** The account menu for whoever is signed in. Render inside <Suspense>. */
export async function CurrentAccountMenu({
  children,
}: {
  children?: React.ReactNode
}) {
  const account = await getCurrentAccount()
  return <AccountMenu label={account.label}>{children}</AccountMenu>
}
