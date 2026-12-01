#!/usr/bin/env bash
# Smoke test en vivo del grupo /panel del API de El Huarike (Fase 1 — Junior B).
# Uso: scripts/panel-smoke.sh
# Requiere: cuenta admin demo del seeder (ver docs/plan-junior-b-integracion-api-panel.md).
#
# Solo lecturas GET (y un login). No muta datos del deploy.

set -euo pipefail

BASE="${VITE_API_URL:-https://huarike-api.pomareda.dev/api/v1}"
CORREO="${PANEL_CORREO:-ana.quispe@elhuarike.pe}"
PASSWORD="${PANEL_PASSWORD:-panel2026}"
FECHA="${1:-$(date +%F)}" # por defecto hoy; se puede pasar otra fecha YYYY-MM-DD

resp=$(curl -sS -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"correo\":\"$CORREO\",\"password\":\"$PASSWORD\"}")

TOKEN=$(printf '%s' "$resp" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
if [ -z "$TOKEN" ]; then
  echo "LOGIN FALLO — respuesta del login:"
  printf '%s\n' "$resp" | head -c 400
  exit 1
fi
echo "login OK (token obtenido)"

get() {
  local etiqueta="$1" ruta="$2"
  printf '\n=== GET %s (%s) ===\n' "$ruta" "$etiqueta"
  curl -sS -w '\n[HTTP %{http_code}]\n' -H "Authorization: Bearer $TOKEN" "$BASE/$ruta" | head -c 3000
  printf '\n'
}

get "reservas del dia"       "panel/reservas?fecha=$FECHA"
get "reservas paginadas pag2" "panel/reservas?fecha=$FECHA&page=2"
get "reserva inexistente"    "panel/reservas/HRK-0000"
get "export csv"             "panel/reservas/export.csv?fecha=$FECHA"
get "mesas"                  "panel/mesas"
get "carta"                  "panel/carta"
get "usuarios"               "panel/usuarios"
get "usuarios resumen"       "panel/usuarios/resumen"
get "usuarios export csv"    "panel/usuarios/export.csv"
get "reportes"               "panel/reportes?fecha=$FECHA"
get "reportes rango 30d"     "panel/reportes/rango?desde=$FECHA&hasta=$FECHA"
get "calendario"             "panel/calendario?anio=$(date +%Y)&mes=$(date +%-m)"
get "calendario semana"      "panel/calendario/semana?fecha=$FECHA"
get "cambios desde hoy"      "panel/cambios?desde=${FECHA}T00:00:00-05:00"
get "promociones"            "panel/promociones"
get "horarios"               "panel/horarios"
get "turnos"                 "panel/turnos"
get "disponibilidad pub"     "disponibilidad?fecha=$FECHA&personas=2"
get "reportes rango 400d"    "panel/reportes/rango?desde=$(date -d "-399 days" +%F)&hasta=$FECHA"

echo
echo "Smoke completado."
