#!/bin/sh
# Builds the site, serves it with nginx and rebuilds whenever /content changes
# (or the day changes, so the contribution board stays current).
# Polling instead of inotify: works on any mount (NFS, Docker Desktop, WSL).
set -u
INTERVAL="${WATCH_INTERVAL:-10}"
export OUT_DIR=/tmp/next

sig() { { date -u +%F; find "$CONTENT_DIR" -type f -not -path '*/.git/*' -exec stat -c '%n %Y %s' {} + | sort; } | md5sum; }

build() {
  rm -rf "$OUT_DIR"
  if npx astro build >/tmp/build.log 2>&1; then
    rm -rf /srv/site.old && { [ -d /srv/site ] && mv /srv/site /srv/site.old; }
    mv "$OUT_DIR" /srv/site && rm -rf /srv/site.old
    echo "[codecave] build ok"
  else
    cat /tmp/build.log; echo "[codecave] build FAILED, keeping previous site"
    return 1
  fi
}

[ -d "$CONTENT_DIR" ] || { echo "[codecave] CONTENT_DIR $CONTENT_DIR not found"; exit 1; }
last=$(sig)
build || mkdir -p /srv/site   # serve something (404s) even if the first build fails
nginx -g 'daemon off;' &
NGINX=$!
trap 'kill $NGINX; exit 0' TERM INT

while kill -0 $NGINX 2>/dev/null; do
  sleep "$INTERVAL" & wait $!
  now=$(sig)
  if [ "$now" != "$last" ]; then
    echo "[codecave] change detected, rebuilding"
    last=$now
    build
  fi
done
