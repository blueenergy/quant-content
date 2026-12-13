#!/usr/bin/env bash
# Pull the latest quant-content release into a host directory.
#
# This runs on the web host (or any machine that serves /articles/). It never
# builds content and never runs content-repo code: it downloads the immutable
# release tarball, verifies its checksum, extracts it, and atomically switches
# the `current` symlink. No quant-web restart is needed because the directory
# is mounted into the nginx container.
#
# Install (example):
#   mkdir -p /root/quant-web/content
#   install -m 0755 scripts/pull-release.sh /root/quant-web/pull-content.sh
#   /root/quant-web/pull-content.sh
#   echo '*/5 * * * * /root/quant-web/pull-content.sh >> /root/quant-web/content-pull.log 2>&1' | crontab -
#
# Required: curl, tar, sha256sum, python3 (for release JSON), flock.
set -euo pipefail

REPO="${REPO:-blueenergy/quant-content}"
CONTENT_DIR="${CONTENT_DIR:-/root/quant-web/content}"
RELEASES_DIR="${RELEASES_DIR:-$CONTENT_DIR/releases}"
CURRENT_LINK="${CURRENT_LINK:-$CONTENT_DIR/current}"
# Optional: a real directory that is bind-mounted into the nginx container.
# Docker resolves a bind-mounted symlink at container start, so `current` alone
# cannot be swapped without recreating the container. With LIVE_DIR set, the
# script rsyncs each verified release into this directory in place; the
# container keeps its mount and serves the new files immediately.
LIVE_DIR="${LIVE_DIR:-}"
STATE_FILE="${STATE_FILE:-$CONTENT_DIR/live-tag}"
LOCK_FILE="${LOCK_FILE:-/tmp/quant-content-pull.lock}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"
API_BASE="${API_BASE:-https://api.github.com/repos/$REPO}"

# Optional overrides for testing against a local tarball.
TAG="${TAG:-}"
TARBALL_URL="${TARBALL_URL:-}"
CHECKSUMS_URL="${CHECKSUMS_URL:-}"

log() { printf '%s %s\n' "$(date '+%F %T')" "$*"; }

mkdir -p "$RELEASES_DIR"
if [ -n "$LIVE_DIR" ]; then
  if ! command -v rsync >/dev/null 2>&1; then
    log "rsync is required when LIVE_DIR is set"
    exit 1
  fi
  mkdir -p "$LIVE_DIR"
fi
exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  log "another pull is running; skip"
  exit 0
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

if [ -z "$TARBALL_URL" ]; then
  if [ -n "$TAG" ]; then
    release_url="$API_BASE/releases/tags/$TAG"
  else
    release_url="$API_BASE/releases/latest"
  fi

  if ! curl -fsSL -m 30 -H 'Accept: application/vnd.github+json' "$release_url" -o "$tmp/release.json"; then
    log "failed to fetch release metadata from $release_url; keeping current"
    exit 1
  fi

  tag="$(python3 - "$tmp/release.json" <<'PY'
import json, sys
print(json.load(open(sys.argv[1]))["tag_name"])
PY
)"
  tarball_url="$(python3 - "$tmp/release.json" <<'PY'
import json, sys
data = json.load(open(sys.argv[1]))
for asset in data.get("assets", []):
    if asset.get("name") == "site.tar.gz":
        print(asset["browser_download_url"])
        break
PY
)"
  checksums_url="$(python3 - "$tmp/release.json" <<'PY'
import json, sys
data = json.load(open(sys.argv[1]))
for asset in data.get("assets", []):
    if asset.get("name") == "SHA256SUMS":
        print(asset["browser_download_url"])
        break
PY
)"
else
  tag="${TAG:-local}"
  tarball_url="$TARBALL_URL"
  checksums_url="${CHECKSUMS_URL:-}"
fi

if [ -z "$tag" ] || [ -z "$tarball_url" ] || [ -z "$checksums_url" ]; then
  log "release metadata incomplete (tag='$tag' tarball='$tarball_url' checksums='$checksums_url'); skip"
  exit 1
fi

if [ -n "$LIVE_DIR" ]; then
  current_tag="$(cat "$STATE_FILE" 2>/dev/null || true)"
elif [ -L "$CURRENT_LINK" ]; then
  current_tag="$(basename "$(readlink "$CURRENT_LINK")")"
else
  current_tag=""
fi
if [ -n "$current_tag" ] && [ "$current_tag" = "$tag" ]; then
  log "already on $tag; skip"
  exit 0
fi

log "current=$(readlink "$CURRENT_LINK" 2>/dev/null || echo none) target=$tag; downloading"
if ! curl -fsSL -m 120 "$tarball_url" -o "$tmp/site.tar.gz"; then
  log "failed to download $tarball_url; keeping current"
  exit 1
fi
if ! curl -fsSL -m 30 "$checksums_url" -o "$tmp/SHA256SUMS"; then
  log "failed to download checksums; keeping current"
  exit 1
fi

if ! (cd "$tmp" && sha256sum -c SHA256SUMS --status); then
  log "checksum verification failed; keeping current"
  exit 1
fi

mkdir -p "$tmp/unpack"
tar -xzf "$tmp/site.tar.gz" -C "$tmp/unpack"

if [ ! -f "$tmp/unpack/index.html" ] || [ ! -f "$tmp/unpack/content.json" ]; then
  log "release is missing index.html or content.json; keeping current"
  exit 1
fi

if [ -e "$RELEASES_DIR/$tag" ]; then
  rm -rf "$RELEASES_DIR/$tag"
fi
mv "$tmp/unpack" "$RELEASES_DIR/$tag"
ln -sfn "releases/$tag" "$CURRENT_LINK"
if [ -n "$LIVE_DIR" ]; then
  rsync -a --delete --delay-updates "$RELEASES_DIR/$tag/" "$LIVE_DIR/"
  printf '%s\n' "$tag" > "$STATE_FILE"
  log "synced $tag to $LIVE_DIR"
else
  log "switched to $tag"
fi

current="$(basename "$(readlink "$CURRENT_LINK")")"
find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %f\n' \
  | sort -nr \
  | awk -v keep="$KEEP_RELEASES" 'NR > keep { print $2 }' \
  | while IFS= read -r old; do
      [ "$old" = "$current" ] && continue
      rm -rf "$RELEASES_DIR/$old"
      log "pruned old release $old"
    done

log "done; current -> $current"
