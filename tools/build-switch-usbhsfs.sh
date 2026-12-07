#!/usr/bin/env bash
# libusbhsfs (DarkMatterCore) for the Switch build: USB drives, as Goldleaf
# reads them. Same commit as Goldleaf's submodule (b1ff881), same GPL build
# (NTFS through ntfs-3g, EXT2/3/4 through lwext4), installed into
# .deps/<target> like the other dependencies. Needs the two portlibs once:
#   sudo dkp-pacman -S switch-ntfs-3g switch-lwext4
#
#   build-switch-usbhsfs.sh [switch|switch2]
#
# switch2 builds it with libounce (ounce-devkit) for the Switch 2, in a
# checkout of its own: libusbhsfs keeps its objects in its tree, and the
# Switch's must not be reused.
set -euo pipefail
target="${1:-switch}"
case "$target" in
  switch|switch2) ;;
  *) echo "usage: build-switch-usbhsfs.sh [switch|switch2]" >&2; exit 2 ;;
esac
root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/.deps/build-$target/libusbhsfs"
out="$root/.deps/$target"
commit=b1ff8811a762adf1b585b762b21308d458d43bfa
export DEVKITPRO="${DEVKITPRO:-/opt/devkitpro}"
for lib in libntfs-3g.a liblwext4.a; do
  [[ -f "$DEVKITPRO/portlibs/switch/lib/$lib" ]] || { echo "missing $lib: sudo dkp-pacman -S switch-ntfs-3g switch-lwext4" >&2; exit 1; }
done
if [[ ! -d "$src/.git" ]]; then
  mkdir -p "$(dirname "$src")"
  git clone -q https://github.com/DarkMatterCore/libusbhsfs.git "$src"
fi
cd "$src"
git checkout -q -- Makefile
git checkout -q "$commit"
# This devkitA64's GCC is newer than the 2024 code and turns a variable that
# is set but never read into an error under -Werror; leave it a warning.
sed -i.orig 's/BUILD_CFLAGS="-DNDEBUG=1 -O2"/BUILD_CFLAGS="-DNDEBUG=1 -O2 -Wno-error=unused-but-set-variable"/' Makefile
if [[ "$target" == switch2 ]]; then
  # libounce's rules (which set LIBNX to libounce and define __SWITCH2__) and
  # the Switch 2's CPU in place of the Switch's.
  sed -i.orig2 -e 's#$(DEVKITPRO)/libnx/switch_rules#$(DEVKITPRO)/libounce/switch2_rules#' \
               -e 's#-march=armv8-a+crc+crypto -mtune=cortex-a57#$(SWITCH2_CPU)#' Makefile
  grep -q 'libounce/switch2_rules' Makefile && grep -q 'SWITCH2_CPU' Makefile ||
    { echo "libusbhsfs's Makefile didn't take the Switch 2 settings" >&2; exit 1; }
fi
make BUILD_TYPE=GPL -j8 >/dev/null
mkdir -p "$out/lib" "$out/include"
cp lib/libusbhsfs.a "$out/lib/"
cp include/usbhsfs.h "$out/include/"
cp LICENSE_GPLv2+.md "$out/libusbhsfs-LICENSE.md"
echo "libusbhsfs ${commit:0:7} (GPL) for $target in $out"
