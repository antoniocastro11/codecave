# ---- deps (shared) ----
FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV ASTRO_TELEMETRY_DISABLED=1 CONTENT_DIR=/content

# ---- dev: astro dev server with hot reload ----
FROM base AS dev
EXPOSE 4321
CMD ["npm", "run", "dev"]

# ---- prod: nginx + watcher that rebuilds when /content changes ----
FROM base AS prod
RUN apk add --no-cache nginx
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && mkdir -p /srv/site /run/nginx
EXPOSE 80
ENTRYPOINT ["/entrypoint.sh"]
