/*
 * The portfolio's grid, shared by the page and its skeleton so they line up.
 * Wide screens: the main column (total, holdings, accounts) and a 20rem rail
 * (allocation, the page's aside) that spans its three rows. Phones: one
 * column, in DOM order.
 */
export const portfolioGrid =
  "grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"

/** Placed explicitly, so the main column's cards flow around it. */
export const portfolioRail =
  "grid content-start gap-4 sm:gap-6 lg:col-start-2 lg:row-span-3 lg:row-start-1"
