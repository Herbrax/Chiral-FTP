# Changelog

## 1.3

chiral-ftp now runs on the **Nintendo Switch 2**, as homebrew from hbmenu
under kaiHEN. That makes seven platforms: Windows, Mac, Linux, Android,
Nintendo Switch, Nintendo Switch 2 and PS5.

### New: Nintendo Switch 2

- **The whole app, as on the Switch:** the FTP server, the web app, the file
  manager, the FTP / SFTP client and Quick connect.

### New: when a file is already there

- **chiral-ftp asks** when a file you upload, download, copy or move has the
  same name as one already there: **Replace**, **Skip** or **Keep
  duplicate**, with sizes and dates of both. When more files of the same
  transfer have that problem, **Replace (all)**, **Skip (all)** and **Keep
  duplicates (all)** answer for all of them. Everywhere: in the app on every
  platform and in the web app, and either one can answer.
- **Keep duplicate** saves the new one as `name (1).ext`, or the next free
  number. Duplicates are now numbered from (1).
- **Settings > When the file already exists** has **Ask me**, now the
  default. The other choices stay, for transfers that should never stop.
- **Copying or moving a folder onto one with the same name** now merges
  them: the question comes only for files both have. A file you skip while
  moving stays where it was.

### Better in the file manager

- **Pulling out a USB drive** (Switch and Switch 2) no longer leaves it
  listed: a pane showing the drives updates by itself, and a pane open
  inside the drive goes back to the drive list and says the drive was
  removed. A drive plugged in appears in the list the same way.
- **Long names are readable:** the name of the file or drive under the
  cursor scrolls to show all of it, and drive names have more room. On the
  consoles and Android TV.

### New in the web app

- **Upload whole folders**, with their subfolders: the new **Upload folder**
  button, or drop folders on the page.
- The "Replace existing" box is gone: the question above replaces it.

## 1.2

chiral-ftp now runs on **Android**: phones, tablets, foldables and
**Android TV**, from one APK. That makes six platforms: Windows, Mac, Linux,
Android, Nintendo Switch and PS5. All of them find each other with Quick
connect, and from this version on, all of them **update themselves**.

**Thank you**: chiral-ftp has already passed **1,500 downloads**. Every bug
report, idea and kind word since 1.0 has gone into making it better.

### New: chiral-ftp.com

chiral-ftp now has its own website, **[chiral-ftp.com](https://chiral-ftp.com)**,
with the downloads for every platform in one place
([chiral-ftp.com/download](https://chiral-ftp.com/download)).

### New: Android phones, tablets and foldables

| Files | Client | Quick connect |
|---|---|---|
| ![The file manager on an Android device](docs/screenshots/android-files.png) | ![An Android device and a NAS, both in Movies](docs/screenshots/android-client.png) | ![A TV, a Switch and a PS5 nearby, and where to get chiral-ftp](docs/screenshots/android-quick-connect.png) |

- **Everything the other versions do**: the **SFTP or FTP server**, the
  **web app**, the **file manager** and the **FTP / SFTP client** with
  saved sites, resume and up to 30 transfers at once.
- **Made for a touch screen**: tabs for Files, Client, Server, Quick
  connect, Transfers and Settings. Tap to open, long-press to mark, drag
  to scroll.
- **Fits any screen and follows it as it changes.** A phone shows one pane
  at a time. An unfolded foldable or a tablet shows two side by side. A
  cover screen gets a compact layout. Sideways, the tabs slide in from the
  edge. Folding, unfolding or turning the phone keeps your folders, marks
  and scroll positions.
- **File manager**: cut, copy and paste, rename, delete, new folder,
  mark all, and copy to the other side.
- **Open files in other apps**: Open, Open with… and Share hand a file to
  the app that opens it. An APK opens in the system installer.
- **Sort by** name (A–Z or Z–A), date (newest or oldest first), size
  (largest or smallest first) or type, in the file manager and the client.
  The choice is remembered.
- **SFTP server** (encrypted) or FTP, on the same screen, with the server's
  key fingerprint so you can check it when you connect.
- **Back** goes up a folder. On the first screen it goes to the home
  screen, and the servers keep running.
- chiral-ftp asks for **All files access** so it can manage and share your
  whole storage. Without it, it still works, with only what Android lets
  any app see.
- Android 8.0 or later, on ARM (64- and 32-bit) and x86_64.

### New: Android TV

| The start screen | The file manager, with the remote's buttons |
|---|---|
| ![chiral-ftp's start screen on Android TV](docs/screenshots/androidtv-start.png) | ![Two folders side by side, one file marked](docs/screenshots/androidtv-file-manager.png) |

- **The TV interface**, the same one the PS5 and the Switch have, used
  with the remote.
- **The remote's buttons**: the D-pad moves, **OK** opens, **Back** goes
  back, **hold OK** opens the menu (settings, the message log, About), and
  **Play/Pause** marks. The bottom bar shows the remote's buttons, or a
  gamepad's (A, B, X, Y) as soon as you use one.
- Back on the start screen goes to the TV's home screen; the servers keep
  running.

### New: updates, on every platform

- **chiral-ftp tells you when there's a new version**, on all six
  platforms. At startup it asks chiral-ftp.com, and when there's a newer one
  it offers **Update**, **Not now** (asks again in 7 days) or **Skip this
  version**.
- **Update installs it for you**, with a progress bar:
  - **Windows, Mac and Linux**: the `.exe`, the `.app` or the AppImage is
    replaced where it is, and chiral-ftp restarts on the new version.
  - **Android**: the new APK goes to Android's installer, as when you
    install one by hand. Your settings stay.
  - **Nintendo Switch**: the `.nro` you started is replaced, under the same
    name. chiral-ftp then closes; open it again from hbmenu.
  - **PS5**: chiral-ftp closes, the new version is put in its folder, and a
    notification says when it's ready to open. It needs the payload loader
    on port 9021, like chiral-ftp itself. With more than one copy installed,
    it says so and changes none of them.
- **Where a copy can't update itself**, you get the download page instead:
  a folder this account can't change, a Mac app opened straight from the
  disk image or from Downloads, or a Switch `.nro` started without hbmenu.
- **Settings > Check for updates** turns the startup check off, and **Check
  now** asks straight away, on computers, phones, TVs and consoles. The check
  sends the platform, the version and a random ID made on first start, to
  count devices; nothing else. Test builds (`-beta`, `-alpha`, `-dev`) never
  check.
- **On the Switch, the console's clock must be right**: the secure
  connection checks dates. When the check fails, the message log shows the
  console's date and where to set it.
- Copies of 1.1 and earlier don't have this yet: download 1.2 once by hand,
  and it takes care of the next ones.

### Mac: a disk image

- The Mac download is now **`chiral-ftp-1.2.dmg`**: open it and drag
  chiral-ftp onto **Applications**, as the window shows. The window also
  says how to open an app that Apple hasn't checked (**System Settings >
  Privacy & Security > Open Anyway**).

### Everywhere

| On the PS5 | On a computer |
|---|---|
| ![Quick connect on the PS5, with the download links](docs/screenshots/ps5-quick-connect.png) | ![Quick connect on a computer, with the download links](docs/screenshots/computer-quick-connect.png) |

- **Quick connect shows where to get chiral-ftp** for your other devices:
  chiral-ftp.com/download and the GitHub releases.
- **Android devices show up in Quick connect** with a phone or a TV
  icon, as "Android" and "Android TV".
- **About** lists every platform chiral-ftp runs on, with links to
  chiral-ftp.com and the GitHub repository.

### Later: the app stores

If there's enough demand, a signed Android version will come to the **Google
Play Store**, and a signed Mac version to the **Mac App Store**. Until then,
the downloads here are unsigned: the Install steps below say how to open
them the first time.

### For developers: every platform builds on GitHub

- **Each platform has its own GitHub Actions workflow**: Windows, Mac,
  Linux (x86_64 and ARM64 AppImages), Android, Switch and PS5. Every push to
  `dev` builds all of them, and each run's page has its file to download. Run
  one by hand with a version, such as `1.2-beta`, for a test build (a test
  version never asks for updates).
- **New Release** builds the platforms you tick and, only if every one of
  them succeeds, tags the version and makes its release: the files, the notes
  from this changelog and the checksums. Run again for an existing version, it
  adds the ticked platforms' files to that release.
- **Latest version** keeps `latest_version.json`, each platform's newest
  file, up to date for the website.

## 1.1

chiral-ftp now has downloads for **Windows**, **Mac** and **Linux**, next to
the **PS5** and the **Nintendo Switch**. And every copy of chiral-ftp on
your network can now find and open the others in two presses: **Quick
connect**.

### New: Quick connect

| On the PS5 | On a Mac |
|---|---|
| ![Quick connect on the PS5: the Mac and the Switch nearby](docs/screenshots/ps5-quick-connect.png) | ![Quick connect on a Mac: the Switch and the PS5 nearby](docs/screenshots/computer-quick-connect.png) |
| ![The PS5 asks the Mac to share, with a 4-digit code](docs/screenshots/ps5-quick-connect-asking.png) | ![The Mac shows the PS5's request with the same code: Allow or Deny](docs/screenshots/computer-quick-connect-request.png) |

- **Every copy of chiral-ftp on your network shows up**, whatever it is
  doing: no server has to be running, and nothing has to be set up.
- **Ask one to share.** It shows your request with a 4-digit code; check
  it's the same code on both screens and press **Allow**. The other device
  starts its server, and you are connected and browsing it.
- **The login it hands out works only from the device that asked**, and only
  while that server runs. Deny, or let the request time out, and nothing is
  shared.
- On a console, Quick connect is on the start screen (press **Up**) and runs
  while chiral-ftp is open there. On a computer it's in the sidebar (or
  **⌘K** on a Mac) and runs whenever the app is open.
- The list stays current even on Wi-Fi that drops broadcasts.

### New: Windows, Mac and Linux

| The app on a computer | The web app, in your browser |
|---|---|
| ![The computer interface: a sidebar of pages, here the SFTP server running](docs/screenshots/computer-server.png) | ![The web app's FTP / SFTP client, connected to a PS5](docs/screenshots/web-client.png) |

- **Windows**: one `.exe` (x64; it runs on Windows on ARM too), nothing to
  install. **Mac**: `chiral-ftp.app`. Double-click it, or drag it to
  Applications; it carries its own libraries. **Linux**: one `.AppImage`
  file.
- **Made for a computer** (Windows, Mac and Linux alike): a sidebar with
  the server, the web app, Quick connect, the message log and Settings, each
  a page with ordinary switches, fields and buttons; on a Mac the menu bar
  has everything, with shortcuts.
- **The mouse works everywhere**: hover, click, right-click, scroll, and
  click outside a panel to close it.
- **Sharp text**: the layout follows the window instead of scaling a fixed
  screen, and text is rendered with hinting.
- **SFTP server** (encrypted, the default) or FTP, on the same screen.
- **Shares your home folder** by default. **Whole computer** shares
  everything, after a confirmation. chiral-ftp's own settings (saved
  passwords, the server's login and its private key) are never shared,
  whatever folder is.
- **The web app opens in your browser.** By default only this computer can
  reach it; switch "Reachable from" to your home network to use it from a
  phone or another device.
- **Network**: when a computer is on several networks (Wi-Fi, Ethernet, a
  VPN), Settings > Network chooses the address to show. Automatic prefers
  your home network.
- On a computer, the file manager and the FTP / SFTP client are in the web
  app, in your browser.

### New on the Switch: USB drives

| The drive list | The SD card and a USB drive, side by side |
|---|---|
| ![The Switch's drive list with a USB drive](docs/screenshots/switch-file-manager-drives.png) | ![The file manager: /switch on the SD card, /usb0 on the USB drive](docs/screenshots/switch-file-manager.png) |

- **USB drives show up in the drive list** as soon as they're plugged in:
  FAT32, exFAT, NTFS and ext2/3/4. Browse, copy and move between them and
  the SD card in the file manager, and reach them over the FTP server
  (`/usb0`) and the web app.
- **Free space is shown again** for the SD card and for USB drives.

### New on the PS5

- **Free space is shown** for the internal storage, an M.2 drive and USB
  drives.
- The start screen says how the app got full storage access (the
  jailbreak's resident service, or the Lapy helper), or why it didn't.

### Everywhere

| File manager menu (PS5) | Client menu (Switch) |
|---|---|
| ![The PS5 file manager's menu, with Change permissions recursively](docs/screenshots/ps5-file-manager-menu.png) | ![The Switch client's menu: rename, permissions and Delete for the item under the cursor](docs/screenshots/switch-client-menu.png) |

- **Change permissions recursively**: a folder and everything inside it,
  as its own entry next to Change permissions (client, file manager and web
  app). Folders keep x wherever they get r, so they stay openable.
- **Uploads to a PS5 homebrew folder end up 777** (files and folders, any
  path with `/data/homebrew` in it, whichever FTP server the PS5 runs), so
  homebrew copied from another device starts.
- **Rename, permissions and Delete for folders** in the client's menu on
  consoles (OPTIONS on the PS5, Plus on the Switch), for the item under the
  cursor or everything marked.
- **A server that stops answering is let go after 30 seconds**: the client
  says the connection was lost and closes, instead of still saying
  "Connected to…".

### Fixes

- **Switch: closing chiral-ftp during a transfer no longer crashes it**:
  transfers are stopped and waited for before the app exits.
- **Switch: tapping a card no longer opens Quick connect** when the
  controller's focus was on the Quick connect button.
- **Client: pressing Open again while a folder is loading** no longer sends
  the same request again behind the first.
- **Client: the loading spinner no longer covers Disconnect.**
- **Long drive names** no longer run into the path next to them.
- **Computers: folders made by the server, the web app or the file manager
  can be opened** (they were created without the x bit).
- **PS5: the start screen showed the Switch's wording** for full access.

## 1.0.1

chiral-ftp is now cross-platform. The same app runs on the **PS5**, the
**Nintendo Switch** (new) and on **PC and Mac**, from one codebase. Support
for Android, PS4 and other platforms is coming soon.

### New: Nintendo Switch

The first release for the Switch, as homebrew (`.nro`) started from hbmenu.
Everything the PS5 version does is there:

- **FTP server**, **web app**, **file manager** (the SD card) and
  **FTP / SFTP client** with saved sites, history, resume and up to 30
  transfers at once.
- Controls follow the PS5 layout by position: **A** opens, **B** goes back,
  **Y** marks, **X** transfers, **R** switches sides, **Plus** opens the
  menu and **Minus** shows the transfer queue. The bottom bar shows the
  Switch's own buttons.
- **The touch screen works**: tap a row, a card, a menu item or a setting,
  drag a list to scroll, tap outside a menu to close it.
- Text is typed with the system keyboard.
- Sleep is held off and the HOME menu can't close the app while it runs,
  so a transfer isn't cut short.
- The start screen says whether the app got the console's full memory
  (launched over a game, holding **R**) or the album's smaller share.
- English, Spanish, French, Italian and Russian.
- Settings, saved sites and history are kept in `/switch/chiral-ftp`.

### New: PC and Mac

The same app in a window on Windows, macOS or Linux, with the keyboard or
a game controller. There's no download yet: build it from source with
`make PLATFORM=sdl` (see the README).

### PS5

- **Creating, renaming, moving, deleting and uploading files no longer fail
  on folders the app isn't allowed to change** (755 or 766 ones, for
  example): chiral-ftp sets the folder to 777 and tries again. This works in
  the file manager, the web app, the FTP server and the client.
- **Change permissions works again.**
- **New folder and rename work in the two-pane file manager**: the PS5
  keyboard is loaded before the app asks for full storage access. If the
  keyboard still can't open, the app says so instead of doing nothing.
- **Hold Circle** to go back to the start screen from anywhere.
- **Faster drawing**: menus and lists respond more quickly to the
  controller.
- The FTP server notices when its connection died while the console slept,
  instead of claiming to still be running.
- In the client, **Disconnect** is on the server pane while connected.

### Everywhere

- The About screen says which platforms chiral-ftp runs on, and thanks the
  projects each version is built with.
- **The FTP server's default login is now `chiral` / `ftp`** on every
  platform. A login you already set is kept; "Reset to chiral / ftp" on the
  FTP server screen switches to the new one.

### Downloads

- `chiral-ftp-ps5-1.0.1.zip`: the PS5 title (`PPSA96024`). Close chiral-ftp
  before you replace it; your settings in `/data/chiral-ftp` are kept.
- `chiral-ftp.nro`: the Switch homebrew. Copy it into `/switch` on the SD
  card; to update, replace it.

## 1.0

The first release of chiral-ftp: the ultimate file manager and FTP interface
for PS5. It runs as a native homebrew title from the dashboard (via
ShadowMountPlus) and is used with the controller on the TV.

### What's in it

- **FTP server.** Other devices connect to the PS5 with FileZilla, a file
  manager or any FTP app. The screen shows the address and login; change the
  username, password or port, or allow anonymous logins. Live activity:
  connected clients, transfers and speed.
- **Web app.** Open the address it shows in a browser on your PC or phone:
  browse the PS5's files, download them, upload from the browser (drag and
  drop works), copy, move, rename and delete. The FTP client is there too.
- **File manager.** Two panes for copying and moving files on the PS5:
  internal storage, Homebrew, USB drives and extended storage. Copies run in
  the background with progress; a folder is deleted with everything inside.
- **FTP / SFTP client.** Connect to a laptop, PC or NAS and transfer both
  ways: saved sites and recent connections, resume, and up to 30 transfers
  at once (5 by default).
- **Full storage access.** At start, chiral-ftp asks the jailbreak for access
  to the console's real storage (OnionHEN, a resident Lapy, or the packaged
  Lapy helper sent to elfldr on port 9021), the way ProsperoEden does.
- **Every file chiral-ftp writes to the PS5 is 777**, so homebrew you copy
  starts. Files it uploads to a server are set to 777 there too when the
  server allows it.
- **Nine languages:** English, Spanish, French, Italian, Japanese, Korean,
  Chinese, Russian and Arabic, with a language selector in Settings
  ("Automatic" follows the PS5's system language). Japanese, Korean, Chinese
  and Arabic use the PS5's own system fonts.
- Servers and transfers keep running while you use another mode or go to the
  PS5 home screen.

### Requirements

- A jailbroken PS5 with ShadowMountPlus, and an ELF loader (elfldr) on port
  9021 when chiral-ftp starts.
- Tested on PS5 firmware 13.60.

### Known limitations

- Closing chiral-ftp stops its servers and transfers.
- There is no SFTP server yet (the FTP server is plain FTP).
- The web app has no login: anyone on your network can use it while it runs.
- The technical message log and the web pages are in English.
- Arabic text reads right to left, but the screen layout stays left to right,
  and Arabic file names aren't joined.
- Free space on drives isn't shown.
