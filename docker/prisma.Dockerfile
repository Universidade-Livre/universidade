# Base Images
FROM node:24-trixie-slim AS base
FROM gcr.io/distroless/nodejs24-debian13:nonroot AS base-distroless

# Deps Stage
FROM base AS deps
WORKDIR /app
COPY package.json package.source.json
RUN npm init -y \
  && npm install --save-exact \
    "dotenv@$(node -p "require('./package.source.json').devDependencies.dotenv")" \
    "prisma@$(node -p "require('./package.source.json').devDependencies.prisma")" \
    "@prisma/orm-postgres@$(node -p "require('./package.source.json').dependencies['@prisma/orm-postgres']")"

# Runtime Stage
FROM base-distroless AS runtime
WORKDIR /app
COPY --from=deps --chown=nonroot:nonroot /app/node_modules node_modules
COPY --chown=nonroot:nonroot src/server/db src/server/db
COPY --chown=nonroot:nonroot migrations migrations
COPY --chown=nonroot:nonroot prisma.config.ts .

ENV NODE_ENV=production
CMD []
