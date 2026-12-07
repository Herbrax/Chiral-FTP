#!/usr/bin/env bash
# usbfs2rw (ignotusbucius, from USB Tool for Switch 2) for the Switch 2 build:
# USB drives under kaiHEN. libusbhsfs can't be used there: libounce keeps
# libnx's Switch 1 usb:hs client, and the Switch 2's usb:hs takes other
# commands (a domain session, OpenClientSession with the filter, BindBuffer).
# usbfs2rw speaks the Switch 2's, and mounts FAT12/16/32 and exFAT volumes as
# "ums0:".."ums7:" through FatFs (ChaN) -- the names platform/switch/usb_drives.c
# already routes /usbN to. Built exactly as USB Tool builds it (its own
# Makefile, at the commit below), installed into .deps/switch2 like the
# other dependencies. Needs ounce-devkit (libounce).
#
#   build-switch2-usbfs2rw.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/.deps/build-switch2/usbtool-ns2"
out="$root/.deps/switch2"
commit=259379ec03f262c0031169040f869d508718f458   # USB Tool 5.4.0
export DEVKITPRO="${DEVKITPRO:-/opt/devkitpro}"
[[ -d "$DEVKITPRO/libounce" ]] || { echo "libounce not found in $DEVKITPRO: build in ounce-devkit" >&2; exit 1; }
if [[ ! -d "$src/.git" ]]; then
  mkdir -p "$(dirname "$src")"
  git clone -q https://github.com/ignotusbucius/usbtool-ns2.git "$src"
fi
cd "$src"
git fetch -q origin "$commit" 2>/dev/null || true
git checkout -q "$commit"
make -C usbfs2rw clean >/dev/null
make -C usbfs2rw -j8 lib >/dev/null
mkdir -p "$out/lib" "$out/include"
cp usbfs2rw/build/libusbfs2rw.a "$out/lib/"
cp usbfs2rw/include/usbfs2.h "$out/include/"
cp usbfs2rw/third_party/fatfs/LICENSE.txt "$out/fatfs-LICENSE.txt"
echo "usbfs2rw ${commit:0:7} for switch2 in $out"
