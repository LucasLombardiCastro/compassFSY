#!/usr/bin/env bash
#
# Runs a load scenario with the cookies from ../../.env.load.local.
#
#   ./scripts/load/run.sh smoke
#   ./scripts/load/run.sh steady
#   ./scripts/load/run.sh spike
#   ./scripts/load/run.sh login
#   ./scripts/load/run.sh smoke --no-thresholds
#
# Remote targets (anything other than localhost/127.0.0.1) require
# CONFIRM_PROD=1, so a production run is never accidental.

set -euo pipefail

cd "$(dirname "$0")"

usage() {
  cat <<'EOF'
Uso: ./scripts/load/run.sh <smoke|steady|spike|login> [flags do k6]

Pré-requisitos:
  - k6 instalado (brew install k6)
  - ../../.env.load.local preenchido (veja .env.load.example)

Variáveis:
  ENV_FILE     caminho do arquivo de cookies (padrão: ../../.env.load.local)
  CONFIRM_PROD 1 para liberar BASE_URL remoto
  PERSONA      persona do smoke: company | guest | leadership
EOF
}

scenario="${1:-}"
case "$scenario" in
  "" | "-h" | "--help")
    usage
    exit 1
    ;;
esac
shift || true

case "$scenario" in
  smoke | smoke.js) file="smoke.js" ;;
  steady | steady.js) file="steady.js" ;;
  spike | spike.js) file="spike.js" ;;
  login | login.js) file="login.js" ;;
  *)
    echo "Cenário desconhecido: $scenario" >&2
    usage >&2
    exit 1
    ;;
esac

if ! command -v k6 >/dev/null 2>&1; then
  echo "k6 não encontrado. Instale com: brew install k6" >&2
  echo "Alternativa com Docker: veja scripts/load/README.md" >&2
  exit 1
fi

env_file="${ENV_FILE:-../../.env.load.local}"
if [[ ! -f "$env_file" ]]; then
  echo "Arquivo de ambiente não encontrado: $env_file" >&2
  echo "Copie o template: cp scripts/load/.env.load.example .env.load.local" >&2
  exit 1
fi

# Read KEY=VALUE literally: cookies contain ';' and '=', so `source` would
# break them.
while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  [[ -z "$line" || "$line" == \#* ]] && continue
  key="${line%%=*}"
  [[ "$key" == "$line" ]] && continue
  value="${line#*=}"
  value="${value%\"}"
  value="${value#\"}"
  value="${value%\'}"
  value="${value#\'}"
  # Values already exported by the caller win, so `BASE_URL=... ./run.sh` works.
  if [[ -z "${!key+x}" ]]; then
    export "$key=$value"
  fi
done <"$env_file"

base_url="${BASE_URL:-http://localhost:3000}"
export BASE_URL="$base_url"

if [[ "$base_url" != http://localhost* && "$base_url" != http://127.0.0.1* ]]; then
  if [[ "${CONFIRM_PROD:-0}" != "1" ]]; then
    echo "Alvo remoto detectado: $base_url" >&2
    echo "Para confirmar, rode com CONFIRM_PROD=1." >&2
    exit 1
  fi
fi

require() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    echo "Variável ausente em $env_file: $name" >&2
    exit 1
  fi
}

case "$file" in
  smoke.js)
    persona="${PERSONA:-company}"
    export PERSONA="$persona"
    case "$persona" in
      company) require COMPANY_COOKIE ;;
      guest) require GUEST_COOKIE ;;
      leadership) require LEADERSHIP_COOKIES ;;
      *)
        echo "PERSONA inválida: $persona (use company, guest ou leadership)" >&2
        exit 1
        ;;
    esac
    echo "cenário: smoke | persona: $persona | alvo: $BASE_URL"
    ;;
  steady.js | spike.js)
    require COMPANY_COOKIE
    require GUEST_COOKIE
    require LEADERSHIP_COOKIES
    echo "cenário: ${file%.js} | mix 60/25/15 | alvo: $BASE_URL"
    ;;
  login.js)
    require COMPANY_PASSWORD
    echo "cenário: login | alvo: $BASE_URL"
    ;;
esac

exec k6 run -q --no-color "$file" "$@"
