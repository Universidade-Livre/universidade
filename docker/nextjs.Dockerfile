# Base Images
FROM node:24-trixie-slim AS base
RUN corepack enable && corepack prepare pnpm@12.29.0 --activate
FROM gcr.io/distroless/nodejs24-debian13:nonroot AS base-distroless

# Deps Stage
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY scripts/ensure-env.mjs scripts/ensure-env.mjs
RUN CI=true pnpm install --frozen-lockfile

# Build Stage
FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY . .
ENV SKIP_ENV_VALIDATION=true
RUN pnpm exec prisma contract emit && pnpm build

# Runtime Stage
FROM base-distroless AS runtime
WORKDIR /app
COPY --from=build --chown=nonroot:nonroot /app/.next/standalone .
COPY --from=build --chown=nonroot:nonroot /app/.next/static .next/static
COPY --from=build --chown=nonroot:nonroot /app/public public

EXPOSE 3000
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    CHECKPOINT_DISABLE=1

CMD ["server.js"]
