#!/bin/sh
set -e

UPLOAD_DIR="/app/public/uploads"
mkdir -p "$UPLOAD_DIR"

# Coolify persistent volumes are often mounted as root. If we start as root,
# make the upload directory writable, then drop to the non-root app user.
if [ "$(id -u)" = "0" ]; then
  chown -R nextjs:nodejs "$UPLOAD_DIR" || true
  chmod -R u+rwX,g+rwX "$UPLOAD_DIR" || true
  exec su-exec nextjs "$@"
fi

exec "$@"
