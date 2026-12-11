# syntax=docker/dockerfile:1

# Bun-Version auf deine lokale Version festlegen (bun --version), z. B. --build-arg BUN_VERSION=1.3.2
ARG BUN_VERSION=1.3.5

# ---- Stage 1: nur Produktions-Dependencies installieren (wird gecacht, solange sich package.json/bun.lock nicht ändern)
FROM oven/bun:${BUN_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# ---- Stage 2: schlankes Runtime-Image, Bun führt TypeScript direkt aus (kein Build-Schritt nötig)
FROM oven/bun:${BUN_VERSION}-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json ./
# Enthält auch src/db/drizzle (Migrationen inkl. meta/), die beim Start automatisch laufen
COPY src ./src
# Prod-Variante der Meta-Config als meta.yml
COPY meta-prod.yml ./meta.yml
# config.yml (enthält das DB-Passwort) ist bewusst NICHT im Image, sie wird zur Laufzeit eingebunden

# Logs landen in /app/logs, dort darf der unprivilegierte User "bun" schreiben
RUN mkdir -p /app/logs && chown -R bun:bun /app/logs
USER bun

EXPOSE 3000

# Port 3000 = server.port aus der config.yml
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD bun -e "fetch('http://127.0.0.1:3000/api/ping').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["bun", "src/index.ts"]