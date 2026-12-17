FROM docker.io/library/node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@10.17.1 --activate
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
ARG VITE_API_URL
ARG VITE_DASHBOARD_URL
ARG VITE_SITE_URL
ARG VITE_LEGAL_OPERATOR_NAME
ARG VITE_LEGAL_OPERATOR_ADDRESS
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_DASHBOARD_URL=$VITE_DASHBOARD_URL
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV VITE_LEGAL_OPERATOR_NAME=$VITE_LEGAL_OPERATOR_NAME
ENV VITE_LEGAL_OPERATOR_ADDRESS=$VITE_LEGAL_OPERATOR_ADDRESS
RUN pnpm build

FROM docker.io/library/node:22-alpine

WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY --from=build --chown=node:node /app/.output ./.output

USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
