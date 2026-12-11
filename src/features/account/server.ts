import "server-only"

// Server-only public API of the account feature.
export { getAiAccessForCurrentUser, hasAiAccess } from "./ai-access"
export { CurrentAccountMenu } from "./components/current-account-menu"
export { type CurrentAccount, getCurrentAccount } from "./current-account"
