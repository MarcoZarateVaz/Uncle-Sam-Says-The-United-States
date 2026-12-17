/**
 * Endpoint opcional de reportes (S45-R06). Se fija al compilar con `VITE_REPORTS_ENDPOINT` (variable de GitHub Actions),
 * así la política CSP solo permite esa dirección y el usuario no puede enviar datos a otro sitio. Sin él, los reportes
 * se quedan en el dispositivo y se pueden exportar en CSV.
 */
export const ENDPOINT_PATTERN = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{10,200}\/exec$/;

export const isEndpoint = (url: string | undefined | null): url is string => !!url && ENDPOINT_PATTERN.test(url);

const raw = import.meta.env.VITE_REPORTS_ENDPOINT as string | undefined;
export const REPORTS_ENDPOINT: string | null = isEndpoint(raw) ? raw : null;
