#!/bin/sh
set -u
INTERVAL="${WATCH_INTERVAL:-10}"
export OUT_DIR=/tmp/next
sig() {
  {
    date -u +%F
    cat "$ENV_FILE" 2>/dev/null
    node server/settings.mjs dirs | while IFS= read -r dir; do
      find "$dir" \( -name node_modules -o -name '.?*' \) -prune -o -type f -exec stat -c '%n %Y %s' {} + | sort
    done
  } | md5sum
}

build() {
  rm -rf "$OUT_DIR"
  if npx astro build --force >/tmp/build.log 2>&1; then
    rm -rf /srv/site.old && { [ -d /srv/site ] && mv /srv/site /srv/site.old; }
    mv "$OUT_DIR" /srv/site && rm -rf /srv/site.old
    echo "[codecave] build ok"
  else
    cat /tmp/build.log; echo "[codecave] build FAILED, keeping previous site"
    return 1
  fi
}

node server/settings.mjs &
last=$(sig)
build || mkdir -p /srv/site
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
