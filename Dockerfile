FROM node:22.22.0-bookworm-slim AS build
WORKDIR /srv/speech-coach
ENV SHARP_IGNORE_GLOBAL_LIBVIPS=1 WRANGLER_SEND_METRICS=false
COPY app/package.json app/package-lock.json ./app/
RUN cd app && npm ci --include=dev --include=optional --no-audit --no-fund
COPY seed ./seed
COPY app ./app
RUN cd app && npm run build

FROM node:22.22.0-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /srv/speech-coach/app
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
COPY --from=build /srv/speech-coach/app/node_modules ./node_modules
COPY --from=build /srv/speech-coach/app/dist ./dist
COPY --from=build /srv/speech-coach/app/drizzle ./drizzle
COPY --from=build /srv/speech-coach/app/deploy ./deploy
COPY --from=build /srv/speech-coach/app/package.json ./package.json
EXPOSE 8080
CMD ["node", "deploy/server.mjs"]
