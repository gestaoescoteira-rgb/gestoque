#!/usr/bin/env bash
# Disposable Linux lab only. No cloud CLI, permanent files or service installation.
set -euo pipefail
umask 077
case "$(uname -sm)" in
  "Linux x86_64")
    arch=amd64
    digest=07da74902ea02b35acf06dd5e446e02fd8dd982f82ca06a0ae6c4e27a38d0cd4 ;;
  "Linux aarch64")
    arch=arm64
    digest=983ce6e4c9bc431d2f8767f72286bb4989859c3526ecc30c529d2c36a7c098b8 ;;
  *) echo "Unsupported lab platform" >&2; exit 1 ;;
esac
lab="$(mktemp -d)"
trap 'rm -rf -- "$lab"' EXIT
curl --fail --silent --show-error --location --retry 2 --max-time 120 \
  "https://github.com/openbao/openbao/releases/download/v2.7.4/openbao_2.7.4_linux_${arch}.tar.gz" -o "$lab/bao.tar.gz"
echo "$digest  $lab/bao.tar.gz" | sha256sum --check
tar -xzf "$lab/bao.tar.gz" -C "$lab"
node "$(dirname "$0")/break-glass-openbao.mjs" "$lab/bao"
