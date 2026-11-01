/**
 * Iconos del design system (`icono/<nombre>` en el UI Kit de Figma).
 *
 * Se dibujan como SVG en linea para no cargar una fuente de iconos extra: el
 * trazo usa `currentColor`, asi que el color lo decide el CSS del contexto.
 * El juego base son los 20 nombres del kit; los ultimos son extensiones del
 * sitio publico (redes, correo y libro de reclamaciones).
 */

const TRAZOS = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 19c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <circle cx="17.5" cy="8.5" r="2.5" />
      <path d="M17.5 13.5c2.6 0 4.5 1.9 4.5 4.5" />
    </>
  ),
  mesa: (
    <>
      <ellipse cx="12" cy="8" rx="8" ry="3" />
      <path d="M4 8v8M20 8v8M12 11v8" />
    </>
  ),
  check: <path d="M4 12.5 9 17.5 20 6" />,
  "chevron-left": <path d="M15 5 8 12l7 7" />,
  "chevron-right": <path d="M9 5l7 7-7 7" />,
  "chevron-down": <path d="M5 9l7 7 7-7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5 21 21" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6 6 18" />,
  phone: (
    <path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5a2 2 0 0 1 2-2z" />
  ),
  "map-pin": (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  star: (
    <path d="M12 3.5 14.6 9l5.9.8-4.3 4.2 1.1 6-5.3-2.9L6.7 20l1.1-6L3.5 9.8 9.4 9z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 21 20H3z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6" />
      <circle cx="12" cy="7.8" r="0.7" fill="currentColor" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  chat: <path d="M4 5h16v11h-9l-4 4v-4H4z" />,
  whatsapp: (
    <>
      <path d="M20.5 11.5a8.5 8.5 0 0 1-12.8 7.4L3.5 20.5l1.7-4.1A8.5 8.5 0 1 1 20.5 11.5z" />
      <path d="M9 8.5c0 3.3 2.7 6 6 6" />
    </>
  ),
  facebook: (
    <path d="M14 8h2.5V5H14a4 4 0 0 0-4 4v2.5H7.5V15H10v6h3v-6h2.5l.5-3.5H13V9.3c0-.8.4-1.3 1-1.3z" />
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.8" fill="currentColor" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  book: (
    <path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13" />
  ),
  "arrow-right": <path d="M4 12h15M13 6l6 6-6 6" />,
};

export const Icon = ({
  name,
  size = 20,
  strokeWidth = 1.6,
  title,
  className = "",
}) => {
  const trazo = TRAZOS[name];
  if (!trazo) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
      aria-label={title}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {trazo}
    </svg>
  );
};
