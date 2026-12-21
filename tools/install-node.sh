#!/usr/bin/env bash
# Installs the pinned Node.js release to .bin/ after verifying its SHA-256.
# Node runs the tests and the word-list generator; the site itself needs no
# build step. To update: change the version and both hashes, taken from
# https://nodejs.org/dist/v<version>/SHASUMS256.txt.
set -euo pipefail

version=26.15.0
linux_sha256=8cca2e7a67e8e7d21ba7929638b18c5ad1c77a3229c1105b687dd1522b7c3fc6
macos_sha256=301ba5407ac685098145d542eebcba79937595064d4b65a57a94321821c2cf1f

case "$(uname -s)/$(uname -m)" in
  Linux/x86_64) platform=linux-x64 sha256=$linux_sha256 ;;
  Darwin/arm64) platform=darwin-arm64 sha256=$macos_sha256 ;;
  *) echo "No pinned Node build for $(uname -s)/$(uname -m)" >&2; exit 1 ;;
esac

root=$(cd "$(dirname "$0")/.." && pwd)
name="node-v${version}-${platform}"
asset="${name}.tar.xz"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
  --output "$tmp/$asset" "https://nodejs.org/dist/v${version}/${asset}"

if command -v sha256sum >/dev/null; then
  actual=$(sha256sum "$tmp/$asset")
else
  actual=$(shasum -a 256 "$tmp/$asset")
fi
if [ "${actual%% *}" != "$sha256" ]; then
  echo "Checksum mismatch for $asset: expected $sha256, got ${actual%% *}" >&2
  exit 1
fi

rm -rf "$root/.bin/$name"
mkdir -p "$root/.bin"
tar -xJf "$tmp/$asset" -C "$root/.bin"
ln -sfn "$name/bin/node" "$root/.bin/node"
ln -sfn "$name/bin/npm" "$root/.bin/npm"
"$root/.bin/node" --version
