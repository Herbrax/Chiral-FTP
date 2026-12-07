<p align="center"><img src="assets/brand/chiral-ftp-logo-dark.svg" alt="chiral-ftp" width="520"></p>

<p align="center">
  <a href="https://github.com/Herbrax/chiral-ftp/releases"><img src="https://img.shields.io/github/downloads/Herbrax/chiral-ftp/total?color=D9B65E&label=downloads" alt="Downloads"></a>
  <a href="https://github.com/Herbrax/chiral-ftp/stargazers"><img src="https://img.shields.io/github/stars/Herbrax/chiral-ftp?color=D9B65E&label=stars" alt="Stars"></a>
</p>

# chiral-ftp

**The ultimate file manager and FTP interface, on every machine you own.**
chiral-ftp is cross-platform: it runs on the **PS5**, the **Nintendo Switch**,
the **Nintendo Switch 2**,
**Windows**, the **Mac**, **Linux** and **Android** (phones, tablets, foldables
and Android TV). It's used with a controller on the TV, a keyboard and mouse
on a computer, or touch on a phone, and works in the spirit of FileZilla.
Every copy finds the others on your network: **Quick connect** opens one
from another in two presses. And every copy [updates itself](#updates).

| | |
|---|---|
| **PS5** | a native title on the dashboard, via ShadowMountPlus |
| **Nintendo Switch** | homebrew (`.nro`) from hbmenu |
| **Nintendo Switch 2** | homebrew (`chiral-ftp-switch2.nro`) from hbmenu under kaiHEN |
| **Mac** | a `.dmg` with `chiral-ftp.app` (macOS 27 or later, Apple silicon) |
| **Linux** | an `.AppImage` (x86_64 or ARM64) |
| **Windows** | one `.exe` (Windows 10 or 11, x64; runs on Windows on ARM too) |
| **Android** | one `.apk` for phones, tablets, foldables and Android TV (Android 8 or later) |

PS4 and other platforms are next.

When it opens, you choose what to do:

- **FTP server**: turn the console into an FTP server. The screen shows the
  address and login; change the username, password or port, or allow
  anonymous logins. Connected clients, transfers and speed are shown live.
- **Web app**: open chiral-ftp in a browser on your PC or phone. Browse the
  console's files, download them, upload from the browser (drag and drop
  works), copy, move, rename and delete. An FTP client tab is also there.
- **File manager**: two panes for copying and moving files: internal
  storage, Homebrew, USB drives and extended storage on the PS5; the SD card
  and USB drives on the Switch. Free space is shown for each drive.
- **FTP / SFTP client**: connect to a laptop, PC or NAS and transfer both
  ways. Saved sites and recent connections, resume, and up to 30
  simultaneous transfers (5 by default).
- **Quick connect**: see the other copies of chiral-ftp on your network and
  browse one of them, with a code to confirm on its screen. See
  [Quick connect](#quick-connect).

The servers keep running while you use another mode. Closing chiral-ftp
stops them.

| On the PS5 | On the Nintendo Switch |
|---|---|
| ![The start screen on the PS5](docs/screenshots/ps5-start.png) | ![The start screen on the Switch](docs/screenshots/switch-start.png) |
| **On a computer** (Windows, Mac and Linux) | **The web app**, in any browser |
| ![The computer interface: the SFTP server page](docs/screenshots/computer-server.png) | ![The web app's FTP / SFTP client](docs/screenshots/web-client.png) |
| **On a foldable or a tablet** (Android) | **On Android TV** |
| ![The Android file manager, two folders side by side](docs/screenshots/fold-files.png) | ![The start screen on Android TV](docs/screenshots/androidtv-start.png) |

Every screen, on every platform: [Screenshots](#screenshots).

What's new in each version is in [CHANGELOG.md](CHANGELOG.md).

## Languages

Settings → Language; "Automatic" follows the system language.

| | PS5 | Switch | Mac and Linux |
|---|:---:|:---:|:---:|
| English, Spanish, French, Italian, Russian | ✓ | ✓ | ✓ |
| Japanese, Korean, Chinese, Arabic | ✓ | | ✓ |

## PS5

**Requirements**

- A jailbroken PS5 with **ShadowMountPlus** and an **ELF loader (elfldr)
  listening on port 9021** when chiral-ftp starts. chiral-ftp uses it to get
  full access to the console's storage (see Lapy under [Thanks](#thanks));
  without it, the app only sees its own sandbox.
- Tested on PS5 firmware **13.60**. Other firmware may work but hasn't been
  tested.

**Install**

1. Download `chiral-ftp-ps5-1.2.zip` from the releases and unpack it. It
   contains the folder `PPSA96024`.
2. Copy that folder to `/data/homebrew/PPSA96024` on the PS5.
3. Make sure the folder and **every file in it are 777**. The PS5 refuses to
   start a title otherwise ("can't start the game or app"). The zip stores
   all modes as 777, but some FTP clients don't keep them.
4. Start chiral-ftp from the dashboard. The start screen should say "Full
   access to the console's storage", and how it was granted.

**Updating:** from 1.2 on, chiral-ftp offers new versions itself (see
[Updates](#updates)). To update by hand, close chiral-ftp completely before
you replace its files. Most FTP clients overwrite `eboot.bin` in place, and
the console silently refuses that while the title is in use. Upload it under
another name and rename it over the old one, or use `make PLATFORM=ps5
deploy` (see [Building](#building)).

Settings, saved sites and history are kept in `/data/chiral-ftp`, so updates
keep them. Every file chiral-ftp writes to the PS5 is set to 777, so homebrew
you copy starts; files it uploads to a server are set to 777 there too, when
the server allows it.

## Nintendo Switch

**Requirements:** a Switch running custom firmware (Atmosphère) with
**hbmenu**.

**Install**

1. Download `chiral-ftp.nro` from the releases.
2. Copy it into `/switch` on the SD card.
3. Start it from hbmenu.

From 1.2 on, chiral-ftp offers new versions itself (see [Updates](#updates));
to update by hand, replace the `.nro`.

Started from the album, homebrew runs with its memory capped near 448 MB.
That is enough for chiral-ftp, but for the console's full memory hold **R**
while launching a game and pick chiral-ftp from the menu that opens. The
start screen says which one you got.

**USB drives** show up in the drive list as soon as they're plugged in
(FAT32, exFAT, NTFS and ext2/3/4), as `/usb0`, `/usb1`…, in the file
manager, over the FTP server and in the web app.

Settings, saved sites, history and host keys are kept in
`/switch/chiral-ftp`, so updates keep them.

## Nintendo Switch 2

**Requirements:** a Switch 2 running homebrew under **kaiHEN**, with
**hbmenu**.

**Install**

1. Download `chiral-ftp-switch2.nro` from the releases (not `chiral-ftp.nro`,
   which is for the Switch).
2. Copy it into `/switch` on the SD card.
3. Start it from hbmenu.

It is the Switch app built for the Switch 2 with
[libounce](https://github.com/ouncebrew/libounce). On the other devices'
Quick connect lists it is a "Nintendo Switch 2", with an NS2 badge.

**USB drives** formatted **FAT32 or exFAT** show up in the drive list within
a second of being plugged in, as `/usb0`, in the file manager, over the FTP
server and in the web app. One drive at a time, and NTFS and ext4 drives
don't show up on the Switch 2 (they do on the Switch). Before pulling a
drive out, let any copy to it finish. If a drive doesn't show up, the file
`/switch/chiral-ftp/usb.log` on the SD card says why; please attach it to a
bug report.

Settings, saved sites, history and host keys are kept in
`/switch/chiral-ftp`.

## Windows, Mac and Linux

**Mac**

1. Download `chiral-ftp-1.2.dmg` from the releases and open it.
2. Drag `chiral-ftp.app` onto **Applications**, and open it from there (from
   the disk image or Downloads it runs, but can't update itself). It carries
   its own libraries.
3. The app isn't notarized by Apple, so the first time macOS says it can't
   check it: open **System Settings > Privacy & Security** and choose
   **Open Anyway** (or run `xattr -dr com.apple.quarantine
   /Applications/chiral-ftp.app` once).

It needs **macOS 27 or later on Apple silicon**, and keeps its settings in
`~/Library/Application Support/chiral-ftp`.

**Linux**

1. Download `chiral-ftp-1.2-x86_64.AppImage` from the releases, or
   `chiral-ftp-1.2-aarch64.AppImage` for an ARM computer (a Raspberry Pi 4
   or 5 on 64-bit, for example).
2. Make it executable (`chmod +x chiral-ftp-*.AppImage`, or Properties >
   Allow executing as a program) and run it.

It runs on Ubuntu 22.04, Debian 12, Fedora 36 or newer, and others like
them.

It keeps its settings in `~/.local/share/chiral-ftp`.

**Windows**

1. Download `chiral-ftp-1.2-windows-x64.exe` from the releases. It also runs
   on Windows on ARM PCs, through Windows' own x64 emulation.
2. Run it; nothing needs installing. The program isn't signed, so the first
   time Windows SmartScreen says it doesn't recognise it: choose **More info
   > Run anyway**. When Windows Firewall asks, allow private networks, so a
   console or phone can reach the server.

It keeps its settings in `%APPDATA%\chiral-ftp`. To keep everything on a USB
stick instead, settings included, make a folder named `data` next to the
`.exe`: chiral-ftp then keeps its settings there.

On a computer, the window has a sidebar instead of a start screen: the
server, the web app, Quick connect, the message log and Settings, each a
page with ordinary switches, fields and buttons. On a computer, chiral-ftp
is a server first:

- **FTP / SFTP server**: shares your home folder over SFTP, or FTP if you
  switch the protocol. **Choose…** shares another folder; **Whole
  computer** shares everything, after a confirmation. chiral-ftp's own
  settings (saved passwords, the server's login and its key) are never
  shared. SFTP is on port 2222; an app connecting the first time asks you to
  trust the key shown on the screen.
- **Web app**: the file manager and the FTP / SFTP client, opened in your
  browser. By default only this computer can reach it; switch "Reachable
  from" to your home network to use it from a phone or another device.
- **Network**: on a computer with several networks (Wi-Fi, Ethernet, a VPN),
  Settings > Network chooses the address shown. Automatic prefers your home
  network.

To build it yourself instead, see [Building](#building): `make
PLATFORM=sdl` (it needs libssh, `brew install libssh`, for the SFTP server),
then `make PLATFORM=sdl app` for the Mac app.

## Android

**Requirements:** Android 8.0 or later, on ARM (64- and 32-bit) or x86_64.
One APK for phones, tablets, foldables and Android TV.

**Install**

1. Download `chiral-ftp-1.2-android.apk` from the releases, on the device or
   to copy over to it.
2. Open it and install it, allowing your browser or file manager to install
   apps when Android asks.
3. chiral-ftp asks for **All files access**, to manage and share your whole
   storage. Without it, it still works, with only what Android lets any app
   see.

To update by hand, install the new APK over the old one; your settings stay.

**On a phone, a tablet or a foldable**, it's made for touch: tabs for Files,
Client, Server and Quick connect, tap to open, long-press to mark, drag to
scroll. A phone shows one pane at a time; an unfolded foldable or a tablet
shows two side by side, and the layout follows the screen as you fold,
unfold or turn it. Files open in other apps (Open, Open with…, Share), and an
APK opens in the system installer. The server is SFTP or FTP, with its key's
fingerprint on the screen.

**On Android TV**, it has the consoles' interface, used with the remote: the
D-pad moves, **OK** opens, **Back** goes back, **hold OK** opens the menu, and
**Play/Pause** marks. A gamepad works too.

**Back** goes up a folder; on the first screen it goes to the home screen,
and the servers keep running.

## Quick connect

Every copy of chiral-ftp on your network shows up in every other one, PS5,
Switch, Windows, Mac, Linux or Android alike, whatever it's doing. Nothing has to be running
and nothing has to be set up.

1. **Open Quick connect.** On a console or Android TV: press **Up** on the
   start screen. On a computer: **Quick connect** in the sidebar (**⌘K** on a
   Mac). On a phone: the **Quick connect** tab. The devices nearby are
   listed, with their names and addresses.

   | On a console (PS5) | On a computer (Mac) |
   |---|---|
   | ![Quick connect on the PS5: the Mac, the Switch and an Android device nearby](docs/screenshots/ps5-quick-connect.png) | ![Quick connect on a Mac: the Switch, the PS5 and an Android device nearby](docs/screenshots/computer-quick-connect.png) |

2. **Pick one and press Connect** (Cross on the PS5, A on the Switch). Your
   screen shows a 4-digit code while it waits.

   | The PS5 asks the Mac | The Mac asks the Switch |
   |---|---|
   | ![The PS5 asking the Mac, code 3810](docs/screenshots/ps5-quick-connect-asking.png) | ![The Mac asking the Switch, code 2425](docs/screenshots/computer-quick-connect-asking.png) |

3. **On the other device, check the code and press Allow.** It starts its
   server and hands your device a login of its own. You're connected and
   browsing its files: in the client on a console, in the web app on a
   computer.

   | The Mac, asked by the PS5 | The Switch, asked by the Mac |
   |---|---|
   | ![The Mac shows the PS5's request with the same code, 3810](docs/screenshots/computer-quick-connect-request.png) | ![The Switch shows the Mac's request with the same code, 2425](docs/screenshots/switch-quick-connect-request.png) |

The login it hands out works **only from the device that asked**, and only
while that server runs. **Deny**, or let the request run out (30 seconds),
and nothing is shared. A console is visible while chiral-ftp is open on its
start screen; a computer, whenever the app is open. Quick connect uses UDP
port 47121 on your local network.

## Updates

From 1.2 on, chiral-ftp keeps itself up to date, on every platform. At
startup it asks chiral-ftp.com whether there's a newer version, and if there
is, it offers **Update**, **Not now** (asks again in 7 days) or **Skip this
version**.

| | What **Update** does |
|---|---|
| **Windows, Mac, Linux** | Replaces the `.exe`, the `.app` or the AppImage where it is, and restarts on the new version. |
| **Android** | Downloads the new APK and opens Android's installer. Your settings stay. |
| **Nintendo Switch** | Replaces the `.nro` you started, under the same name, then closes. Open it again from hbmenu. |
| **Nintendo Switch 2** | The same as the Switch, with the Switch 2 build. |
| **PS5** | Closes, puts the new version in chiral-ftp's folder, and shows a notification when it's ready to open. It needs the ELF loader on port 9021, like chiral-ftp itself. |

- **When a copy can't update itself**, you get the download page instead:
  for example a folder this account can't change, a Mac app opened from the
  disk image or Downloads, a Switch `.nro` started without hbmenu, or more
  than one copy installed on the PS5.
- **Settings > Check for updates** turns the startup check off; **Check now**
  asks straight away.
- **What the check sends:** the platform, the version and a random ID made on
  first start, to count devices. Nothing else.
- **On the Switch, the console's clock must be right**: the secure connection
  checks dates. If the check fails, the message log shows the console's date
  and where to set it.
- **Test builds** (a version with `-beta`, `-alpha` or `-dev`) never check.

How each platform does it, and its limits, is in
[docs/AutoUpdate.md](docs/AutoUpdate.md).

## Using it

| | PS5 | Switch | Keyboard |
|---|---|---|---|
| Move | D-pad / sticks | D-pad / sticks | Arrow keys |
| Open or select | Cross | A | Enter |
| Back | Circle | B | Esc |
| Menu | OPTIONS | Plus | M |
| Mark | Square | Y | Space |
| Copy / transfer the marked items | Triangle | X | T |
| Switch sides | R1 | R | Tab |
| Transfer queue | Touchpad | Minus | G |

A game controller works on a computer too, with the same layout. So does
the mouse: what it is over is highlighted, a click opens it, a right click
opens the menu, the wheel scrolls, and clicking outside a panel closes it.
On a Mac, the menu bar has the server (⌘1), the web app (⌘2), Quick connect
(⌘K), Settings (⌘,), Transfers (⌘T) and the message log (⌘L).

- Every screen's menu starts with **Start screen**, which always brings you
  back; holding **Back** does the same. On the start screen, the menu opens
  Settings and About.
- On the Switch, the touch screen works as well: tap to select, drag to
  scroll.
- Text is typed with the system keyboard.

**Security.** The FTP server and the web app run on your local network. The
FTP server's login is shown on its screen: change it from the default. The
web app has no login: anyone on your network can use it while it runs, so
stop it when you're done. Both can change anything on the console's storage.

## Screenshots

### On the consoles

The PS5 and the Switch share one layout, made for the TV and a controller.
What changes is the buttons shown at the bottom, the drives, and what the
start screen and About say about the console.

| PS5 | Nintendo Switch |
|---|---|
| **Start screen**<br>![The PS5 start screen](docs/screenshots/ps5-start.png) | **Start screen**<br>![The Switch start screen](docs/screenshots/switch-start.png) |
| **Its menu** (OPTIONS): Settings, message log, About<br>![The PS5 start screen's menu](docs/screenshots/ps5-menu.png) | **Its menu** (Plus): Settings, message log, About, Exit<br>![The Switch start screen's menu](docs/screenshots/switch-menu.png) |
| **FTP server**<br>![The PS5 FTP server, running](docs/screenshots/ps5-ftp-server.png) | **FTP server**<br>![The Switch FTP server, running](docs/screenshots/switch-ftp-server.png) |
| **Web app**<br>![The PS5 web app screen, running](docs/screenshots/ps5-web-app.png) | **Web app**<br>![The Switch web app screen, running](docs/screenshots/switch-web-app.png) |
| **File manager: the drives**<br>![The PS5 drives: internal storage, Homebrew, USB, extended storage](docs/screenshots/ps5-file-manager-drives.png) | **File manager: the drives**<br>![The Switch drives: SD card, Homebrew, Nintendo, a USB drive](docs/screenshots/switch-file-manager-drives.png) |
| **File manager: two folders side by side**<br>![The PS5 file manager: /data/homebrew and a USB drive](docs/screenshots/ps5-file-manager.png) | **File manager: two folders side by side**<br>![The Switch file manager: /switch and a USB drive](docs/screenshots/switch-file-manager.png) |
| **File manager menu**<br>![The PS5 file manager's menu](docs/screenshots/ps5-file-manager-menu.png) | **File manager menu**<br>![The Switch file manager's menu](docs/screenshots/switch-file-manager-menu.png) |
| **FTP / SFTP client: saved servers**<br>![The PS5 client's server list](docs/screenshots/ps5-client-servers.png) | **FTP / SFTP client: saved servers**<br>![The Switch client's server list](docs/screenshots/switch-client-servers.png) |
| **Client, connected to a Mac**<br>![The PS5 client browsing a Mac](docs/screenshots/ps5-client.png) | **Client, connected to a Mac**<br>![The Switch client browsing a Mac](docs/screenshots/switch-client.png) |
| **Client menu**<br>![The PS5 client's menu](docs/screenshots/ps5-client-menu.png) | **Client menu**<br>![The Switch client's menu](docs/screenshots/switch-client-menu.png) |
| **Transfers** (Touchpad)<br>![The PS5 transfer queue, a download running](docs/screenshots/ps5-transfers.png) | **Transfers** (Minus)<br>![The Switch transfer queue, a download running](docs/screenshots/switch-transfers.png) |
| **Quick connect**<br>![Quick connect on the PS5](docs/screenshots/ps5-quick-connect.png) | **Quick connect**<br>![Quick connect on the Switch](docs/screenshots/switch-quick-connect.png) |
| **Quick connect: asking**<br>![The PS5 asking the Mac](docs/screenshots/ps5-quick-connect-asking.png) | **Quick connect: asking**<br>![The Switch asking the Mac](docs/screenshots/switch-quick-connect-asking.png) |
| **Quick connect: being asked**<br>![The PS5 asked by the Mac](docs/screenshots/ps5-quick-connect-request.png) | **Quick connect: being asked**<br>![The Switch asked by the Mac](docs/screenshots/switch-quick-connect-request.png) |
| **Settings**<br>![The PS5 settings](docs/screenshots/ps5-settings.png) | **Settings**<br>![The Switch settings](docs/screenshots/switch-settings.png) |
| **About**<br>![About chiral-ftp on the PS5](docs/screenshots/ps5-about.png) | **About**<br>![About chiral-ftp on the Switch](docs/screenshots/switch-about.png) |

### On a computer (Windows, Mac and Linux)

One window with a sidebar; the same on all three. The file manager and the
client are in the web app, in your browser.

| | |
|---|---|
| **FTP / SFTP server**<br>![The server page, SFTP running](docs/screenshots/computer-server.png) | **Web app**<br>![The web app page, running](docs/screenshots/computer-web-app.png) |
| **Quick connect**<br>![The Quick connect page](docs/screenshots/computer-quick-connect.png) | **Settings**<br>![The Settings page](docs/screenshots/computer-settings.png) |
| **Quick connect: asking**<br>![The Mac asking the Switch](docs/screenshots/computer-quick-connect-asking.png) | **Quick connect: being asked**<br>![The Mac asked by the PS5](docs/screenshots/computer-quick-connect-request.png) |

### On an Android device

Tabs at the bottom for the file manager, the client, the server and Quick
connect. A foldable or a tablet shows two panes side by side, and an
Android TV gets the consoles' layout, used with the remote.

| | | |
|---|---|---|
| **Files**<br>![The file manager in a Download folder](docs/screenshots/android-files.png) | **A file's menu** (long-press)<br>![Open, Open with, Share, Select, Cut, Copy, Rename, Delete](docs/screenshots/android-file-menu.png) | **FTP / SFTP client**<br>![This device above, a NAS below, both in Movies](docs/screenshots/android-client.png) |
| **FTP / SFTP server**<br>![The SFTP server running, with its address and key](docs/screenshots/android-server.png) | **Quick connect**<br>![A TV, a Switch and a PS5 nearby](docs/screenshots/android-quick-connect.png) | **Quick connect: asking**<br>![The Android device asking the PS5, code 5043](docs/screenshots/android-quick-connect-asking.png) |

**Sideways**, the tabs slide in from the edge:

| | | |
|---|---|---|
| **Files**<br>![The file manager on a phone held sideways](docs/screenshots/android-landscape-files.png) | **Client**<br>![The client on a phone held sideways](docs/screenshots/android-landscape-client.png) | **The tabs**<br>![The tabs, slid in from the edge](docs/screenshots/android-landscape-tabs.png) |

**On a foldable or a tablet**, two panes side by side:

| | |
|---|---|
| **Files**<br>![Two folders side by side on an unfolded foldable](docs/screenshots/fold-files.png) | **Client**<br>![This device and a server side by side](docs/screenshots/fold-client.png) |
| **A file's menu**<br>![A file's menu on a foldable](docs/screenshots/fold-file-menu.png) | **FTP / SFTP server**<br>![The server page on a foldable](docs/screenshots/fold-server.png) |
| **Quick connect**<br>![Quick connect on a foldable](docs/screenshots/fold-quick-connect.png) | **Settings and About**<br>![Settings and About side by side](docs/screenshots/fold-settings-about.png) |

**On Android TV**, the consoles' layout, used with the remote:

| | | |
|---|---|---|
| **Start screen**<br>![chiral-ftp's start screen on Android TV](docs/screenshots/androidtv-start.png) | **File manager**<br>![Two folders side by side, one file marked](docs/screenshots/androidtv-file-manager.png) | **Quick connect**<br>![Quick connect on Android TV: a Mac, a Switch, a PS5 and a foldable nearby](docs/screenshots/androidtv-quick-connect.png) |

### The web app, in a browser

The same pages whichever device serves them: a computer, a PS5 or a Switch.

| | |
|---|---|
| **FTP / SFTP client** (here on a Mac, connected to a PS5)<br>![The web app's client](docs/screenshots/web-client.png) | **Files** (here served by a PS5: its drives)<br>![The web app's file manager on a PS5](docs/screenshots/web-files.png) |

## Known gaps

- **Switch: save data and system storage** (NAND) aren't reachable.
- **Switch 2 USB drives**: FAT32 and exFAT only, one at a time.
- **The SFTP server is on computers and Android only**; the consoles'
  server is FTP.
- **Mac**: macOS 27 or later on Apple silicon only, and not notarized
  (see [Windows, Mac and Linux](#windows-mac-and-linux)).

## Building

```sh
make PLATFORM=sdl          # ./chiral-ftp, a window on this computer (default)
make PLATFORM=ps5          # dist/PPSA96024/ and its zip
make PLATFORM=switch       # dist/chiral-ftp/chiral-ftp.nro
make PLATFORM=switch2      # dist/chiral-ftp-switch2/chiral-ftp-switch2.nro (needs ounce-devkit)
make PLATFORM=ps5 release     # adds the PS5 zip to release/, with SHA256SUMS
make PLATFORM=switch release  # and the Switch .nro; the notes cover both
make test                  # unit tests, and a check that every platform is complete
```

Everything shared lives in `engine/`, `web/` and `app/`; what differs lives
in `platform/<name>/`. [docs/LAYOUT.md](docs/LAYOUT.md) explains how, and
[docs/PORTING.md](docs/PORTING.md) is the history of getting there.

**PS5** is built on macOS (Linux should work with minor changes) with the
tooling of
[ps5-native-app-boilerplate](https://github.com/blackbearreloaded/ps5-native-app-boilerplate),
included in `ps5/`:

1. `brew install llvm@18 coreutils gnu-sed bash cmake sdl2 libmicrohttpd`
2. Build the boilerplate's tooling once: `cd ps5 && make` (on macOS, the
   wrappers in `ps5/.hostbin` and the Homebrew GNU tools must be on `PATH`).
3. `make PLATFORM=ps5`. The first run fetches and builds mbedTLS, libssh2 and
   libmicrohttpd for the PS5 (checksums pinned in `tools/build-ps5-deps.sh`),
   and the Lapy helper.
4. `make PLATFORM=ps5 deploy PS5_HOST=<PS5 IP>` sends the build to the PS5
   through an FTP server that runs outside the app's sandbox (ftpsrv on port
   2121). Only changed files are sent, each is verified and renamed into
   place, and everything is set to 777.

**Switch** needs [devkitPro](https://devkitpro.org/wiki/Getting_Started):

```sh
dkp-pacman -S switch-dev switch-libssh2 switch-mbedtls switch-zlib dkp-toolchain-vars
export DEVKITPRO=/opt/devkitpro
```

devkitPro has no package for libmicrohttpd, which the web app needs, so the
first build cross-compiles it into `.deps/switch` (checksum pinned).
`make PLATFORM=switch WEB=0` leaves the web app out and drops that
dependency.

**PC and Mac** need SDL2, libmicrohttpd and pkg-config, plus
`tools/build-sftp-deps.sh host` for libssh2 and mbedTLS.

**Windows** builds in [MSYS2](https://www.msys2.org): the UCRT64 shell for
x64, CLANGARM64 for arm64 (use `mingw-w64-clang-aarch64-` instead of
`mingw-w64-ucrt-x86_64-` below). Everything is linked statically, so the
result is one `.exe` that needs nothing installed beside it.

```sh
pacman -S make mingw-w64-ucrt-x86_64-{gcc,pkgconf,cmake,ninja,python,SDL2,libmicrohttpd,libssh,freetype}
CMAKE_GENERATOR=Ninja bash -o igncr tools/build-sftp-deps.sh host
make PLATFORM=sdl dist     # dist/chiral-ftp-<version>-windows-x64.exe
make PLATFORM=sdl release  # and adds it to release/
```

The shared code is written against POSIX; `platform/sdl/win32/posix.h`
gives it that on Windows, with paths as MSYS2 writes them (`/c/Users`, and
`/` for the list of drives).

**Android** is one APK for every device, with the native library for
arm64-v8a, armeabi-v7a and x86_64. It needs the Android SDK with the NDK and
CMake, JDK 17, Python 3 and curl, and builds on Linux, macOS or Windows (Git
Bash or MSYS2):

```sh
sdkmanager "ndk;28.2.13676358" "cmake;3.31.6" "platforms;android-35" "build-tools;35.0.1"
tools/build-android.sh     # dist/chiral-ftp-<version>-android.apk (debug-signed)
```

The first run fetches and builds the libraries for each ABI (mbedTLS,
libssh2, libssh and libmicrohttpd).

**Every platform also builds on GitHub Actions**, one workflow each, on every
push to `dev`; a run's page has its file. **New Release** builds the ticked
platforms and makes the release, with its notes from
[CHANGELOG.md](CHANGELOG.md) and its checksums. The Switch 2 has its
workflow but no tick in New Release yet.

The generators are Python 3; if your `python3` is called something else, pass
it: `make PYTHON=python`. `tools/render-icon.py` regenerates the Switch icon,
and `tools/render-background.sh` the PS5's dashboard background.

**Translations** live in [i18n/translations.json](i18n/translations.json):
every string the app shows, in English and the eight other languages. The
build refuses a string with no entry, a missing language, or a translation
whose placeholders (`{0}`, `%s`) differ from the English. Corrections from
native speakers are very welcome.

## Bugs and contributions

Found a bug? Please [open an issue](https://github.com/Herbrax/chiral-ftp/issues).
Say what you did, what happened, which console (with its firmware and
jailbreak or custom firmware), and if possible the startup log:
`/data/chiral-ftp/startup.log` on the PS5, `/switch/chiral-ftp/startup.log`
on the Switch. [Pull requests](https://github.com/Herbrax/chiral-ftp/pulls)
are welcome.

## Thanks

chiral-ftp stands on the work of others. Thank you:

**PS5**

- **[ps5-native-app-boilerplate](https://github.com/blackbearreloaded/ps5-native-app-boilerplate)**
  by BlackBearReloaded. It is how chiral-ftp exists as a native dashboard
  title at all. We use its toolchain unchanged (included in `ps5/`): the
  compiler wrapper, the link script and program startup code, the tool that
  converts and signs `eboot.bin`, and its clean-room `libc.prx` runtime,
  which ships in `sce_module/`. The code that sets up the TV display follows
  its VideoOut example, and its notes on what a sandboxed title may and may
  not do (sockets, `fcntl`, name lookups) saved us a lot of trial and error.
- **[ProsperoEden](https://github.com/blackbearreloaded/ProsperoEden)** by
  BlackBearReloaded and contributors. Its storage access client
  (`platform/ps5/elevation/`) is used as is, with one change: chiral-ftp also
  checks that the app really became root before trusting what it can see. We
  also follow its approach to listing folders on the PS5 (reading
  directories with `sceKernelGetdents` and a large buffer), its link recipe
  for the C++ runtime, and how it talks to the system keyboard.
- **[PS5-Lapy-JB-Daemon](https://github.com/ArkSama/PS5-Lapy-JB-Daemon)**
  (Lapy) by ArkSama, with the cooperative one-shot helper from
  [mpereiraesaa's fork](https://github.com/mpereiraesaa/PS5-Lapy-JB-Daemon),
  pinned through BlackBearReloaded's fork. The packaged `lapy.elf` is built
  from their unmodified source; at startup chiral-ftp sends it to the ELF
  loader, and it gives the app access to the console's real storage. That is
  what lets the file manager, the FTP server and the web app reach your
  files.
- The **[PS5 Payload SDK](https://github.com/ps5-payload-dev/sdk)**: its
  compiler, linker and system libraries build the PS5 app, its libraries
  and the Lapy helper.

**Switch**

- **[libnx](https://github.com/switchbrew/libnx)** and
  **[devkitPro](https://devkitpro.org)** by the switchbrew authors, fincs,
  WinterMute and contributors. The whole console layer is libnx: the
  framebuffer, the controllers and touch screen, the system keyboard, the
  fonts and the network, plus the toolchain and libraries the app is built
  with.
- **[ftpd](https://github.com/mtheall/ftpd)** by Michael Theall. Its
  `source/switch/init.c` is where the Switch's service startup comes from:
  which services to open, holding off sleep and exit while a transfer runs,
  and the network buffer settings that make transfers fast.
- **[NX-Shell](https://github.com/joel16/NX-Shell)** by Joel16, the model for
  how the app uses the system keyboard and the SD card.
- **[libusbhsfs](https://github.com/DarkMatterCore/libusbhsfs)** by
  DarkMatterCore, built into the Switch app, with
  **[NTFS-3G](https://github.com/tuxera/ntfs-3g)** and
  **[lwext4](https://github.com/gkostka/lwext4)**: they read USB drives
  (FAT, exFAT, NTFS, ext2/3/4).

**Switch 2**

- **[libounce](https://github.com/ouncebrew/libounce)** and
  **[ounce-devkit](https://github.com/ouncebrew/ounce-devkit)** by ouncebrew:
  libnx made for the Switch 2 (ISC, like libnx, with
  [mimalloc](https://github.com/microsoft/mimalloc), MIT). The Switch 2
  build is the Switch app compiled with them.
- **usbfs2rw** from **[USB Tool](https://github.com/ignotusbucius/usbtool-ns2)**
  by ignotusbucius, built into the Switch 2 app: it reads and writes USB
  drives on the Switch 2, with **[FatFs](http://elm-chan.org/fsw/ff/)** by
  ChaN (FAT and exFAT).

**Everywhere**

- **[websrv](https://github.com/ps5-payload-dev/websrv)** by John Törnblom.
  The web app's embedded-file server comes from it: `web/asset.c`,
  `web/asset.h` and `tools/gen-asset-module.py`, which turn the web pages
  into C arrays served from memory (we added compressed files). Our
  libmicrohttpd setup follows websrv and
  [ps5-web-file-manager](https://github.com/owendswang/ps5-web-file-manager).

Also: [ftpsrv](https://github.com/ps5-payload-dev/ftpsrv) by John Törnblom,
whose command set our FTP server follows (our code is written separately);
[FileZilla](https://filezilla-project.org), whose behaviour the client
follows; and the libraries built into the app: libssh2, Mbed TLS, GNU
libmicrohttpd, Dear ImGui, Noto Sans and IBM Plex Mono, and on computers
SDL2, libssh (the SFTP server) and FreeType (text).

## License

chiral-ftp is free software under the GNU General Public License v3.0 or
later; see [LICENSE](LICENSE). Files taken from other projects keep their
original copyright headers. The licenses of everything bundled in the app are
in its `licenses` folder (GPL-3.0, LGPL-2.1, MIT, BSD, Apache-2.0, OFL).

Made by **Herbrax** (Simo Hakim): [simohakim.com](https://simohakim.com) ·
[LinkedIn](https://www.linkedin.com/in/simo-hakim/)
