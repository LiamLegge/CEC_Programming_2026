#!/bin/sh
# Auto-generate a self-signed TLS certificate if none is mounted into /certs.
CERT=/certs/server.crt
KEY=/certs/server.key

if [ ! -f "$CERT" ] || [ ! -f "$KEY" ]; then
  echo "No certificates found in /certs — generating self-signed cert..."
  mkdir -p /certs
  openssl req -x509 -newkey rsa:2048 \
    -keyout "$KEY" \
    -out "$CERT" \
    -days 365 -nodes \
    -subj "/CN=localhost" \
    -addext "subjectAltName=IP:127.0.0.1,DNS:localhost"
  echo "Self-signed certificate generated."
fi

exec python -m server.run
