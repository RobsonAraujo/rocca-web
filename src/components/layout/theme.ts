/**
 * Marks a production root so the production tokens in globals.css apply to the
 * whole page, portals included. Spread it on the outermost element of each
 * production layout: `<div {...productionTheme}>`. /demo and /preview never
 * carry it, which keeps them on the previous look.
 */
export const productionTheme = { "data-theme": "rocca" } as const
