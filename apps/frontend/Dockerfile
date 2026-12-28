# Build from the repository root: the frontend needs the npm workspace.
#   docker build -f apps/frontend/Dockerfile --build-arg VITE_API_BASE_URL=... .
FROM node:22-alpine AS build
WORKDIR /repo

COPY package.json package-lock.json ./
COPY apps/frontend/package.json apps/frontend/
COPY packages/shared-config/package.json packages/shared-config/
COPY packages/api-contracts/package.json packages/api-contracts/
RUN npm ci --no-audit --no-fund

COPY packages packages
COPY apps/frontend apps/frontend

# Vite embeds this value in the bundle, so it is fixed at build time.
ARG VITE_API_BASE_URL
RUN test -n "$VITE_API_BASE_URL" || (echo "VITE_API_BASE_URL is required" && exit 1)
RUN VITE_API_BASE_URL="$VITE_API_BASE_URL" npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/frontend/dist /usr/share/nginx/html
EXPOSE 8080
