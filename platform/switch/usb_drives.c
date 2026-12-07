/* USB drives on the Switch: libusbhsfs, exactly as Goldleaf uses it
   (commit b1ff881, GPL build: FAT, exFAT, NTFS, EXT2/3/4) -- proved on the
   console first.

   libusbhsfs mounts each drive as a device of its own, "ums0:", "ums1:".
   The app keeps every path unprefixed (docs/AGENT-NOTES.md, 1), so instead
   of teaching engine/ about devices, a small router becomes newlib's
   default device -- the one an unprefixed path goes to -- and sends
   /usbN/... to umsN:/... and everything else to the SD card ("sdmc"),
   exactly as before. Open files and folders remember which of the two they
   belong to. Listing "/" adds a usbN folder for each mounted drive, so the
   FTP server and the web app reach them too.

   The Switch 2 (__SWITCH2__) can't use libusbhsfs: libounce keeps libnx's
   Switch 1 usb:hs client, and the Switch 2's usb:hs takes other commands.
   There usbfs2rw, from USB Tool for Switch 2 (ignotusbucius), mounts the
   drive's FAT and exFAT volumes under the same "umsN:" names, so the router
   is the same; only starting, watching and stopping differ (the end of
   this file), done the way USB Tool does them. */

#include "usb_drives.h"

#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/iosupport.h>
#include <sys/stat.h>
#include <sys/statvfs.h>

#include <switch.h>
#if defined(__SWITCH2__)
#include <usbfs2.h>
#else
#include <usbhsfs.h>
#endif

#define MAX_DRIVES 8
#define PATH_LEN 1024

/* The volumes mounted now, as the router and the drive list see them: the N
   of "umsN:" and what to call it. */
typedef struct {
  int n;
  char label[96];
} vol_t;

static void
set_vol(vol_t *v, int n, const char *what, const char *fs) {
  v->n = n;
  snprintf(v->label, sizeof(v->label), "USB drive%s%s%s%s", what[0] ? ": " : "", what, fs[0] ? ", " : "", fs);
}


static Mutex g_lock;
/* One call into libusbhsfs at a time, from whichever thread. Each of its
   calls takes the manager's mutex and then the drive's
   (usbHsFsManagerIsDriveContextPointerValid), and then, still holding the
   drive's, takes the manager's again to read the disk
   (usbHsFsManagerGetLogicalUnitContextForFatFsDriveNumber). Two threads on
   one drive -- the free-space thread's statvfs and the UI's listing, on the
   console -- each end up waiting for the other's, for ever. Goldleaf only
   reaches drives from one thread and never meets it; chiral-ftp has the UI,
   the servers and the free-space thread. A drive answers one command at a
   time anyway, so this costs nothing. (Its own thread, mounting a drive
   being plugged in, can still meet a caller that way; that is the
   library's to fix.) */
static RMutex g_call;
static vol_t g_vols[MAX_DRIVES];
static u32 g_count;
static u32 g_changes;  // usb_drives_changes(): one more each time the table is redone
static bool g_started;
static const devoptab_t *g_sd;

int
usb_drives_index(const char *path) {
  int n = 0;
  const char *p;

  if(strncmp(path, "/usb", 4) || path[4] < '0' || path[4] > '9') return -1;
  for(p = path + 4; *p >= '0' && *p <= '9'; p++) n = n * 10 + (*p - '0');
  return (*p == 0 || *p == '/') ? n : -1;
}

/* Where a path goes, and as what: /usbN/x -> umsN:/x, anything else ->
   sdmc:<path>. NULL, with errno, when that drive isn't there. */
static const devoptab_t *
route(const char *path, char *out, size_t size, int *drive_root) {
  const int n = usb_drives_index(path);
  if(drive_root) *drive_root = 0;
  if(n >= 0) {
    char dev[16];
    const char *rest = path + 4;
    while(*rest >= '0' && *rest <= '9') rest++;
    snprintf(dev, sizeof(dev), "ums%d:", n);
    const devoptab_t *d = GetDeviceOpTab(dev);
    if(!d) {
      errno = ENOENT;
      return NULL;
    }
    snprintf(out, size, "%s%s", dev, *rest ? rest : "/");
    if(drive_root) *drive_root = !*rest || !strcmp(rest, "/");
    return d;
  }
  snprintf(out, size, "sdmc:%s", path);
  return g_sd;
}

#define ROUTE(path, buf, d)                                                                                            \
  char buf[PATH_LEN];                                                                                                  \
  const devoptab_t *d = route(path, buf, sizeof(buf), NULL);                                                           \
  if(!d) {                                                                                                             \
    r->_errno = ENOENT;                                                                                                \
    return -1;                                                                                                         \
  }

#define NEED(d, fn)                                                                                                    \
  if(!(d)->fn) {                                                                                                       \
    r->_errno = ENOSYS;                                                                                                \
    return -1;                                                                                                         \
  }

/* The call itself. newlib hands every device its own context in
   r->deviceData -- set from the device it thinks it is calling, which is
   the router -- and libusbhsfs's handlers take their drive from exactly
   there (ff_dev.c, ntfs_dev.c, ext_dev.c: fs_ctx = r->deviceData). So the
   real device's context goes in for the call and the router's comes back
   after. Without it, the first call that reached a drive had no drive
   behind it, and crashed. (what and path name the call, for reading.) */
#define CALL(d, what, path, expr)                                                                                      \
  ({                                                                                                                   \
    void *saved_ = r->deviceData;                                                                                      \
    const bool usb_ = (d) != g_sd;                                                                                     \
    if(usb_) rmutexLock(&g_call);                                                                                      \
    r->deviceData = (d)->deviceData;                                                                                   \
    __typeof__(expr) rc_ = (expr);                                                                                     \
    r->deviceData = saved_;                                                                                            \
    if(usb_) rmutexUnlock(&g_call);                                                                                    \
    rc_;                                                                                                               \
  })

/* ---------- open files: the real device's own state, behind ours ---------- */

typedef struct {
  const devoptab_t *real;
  void *inner;
} rfile_t;

static int
r_open(struct _reent *r, void *fs, const char *path, int flags, int mode) {
  rfile_t *f = fs;
  ROUTE(path, real, d);
  NEED(d, open_r);
  f->real = d;
  f->inner = calloc(1, d->structSize ? d->structSize : 1);
  if(!f->inner) {
    r->_errno = ENOMEM;
    return -1;
  }
  int rc = CALL(d, "open", real, d->open_r(r, f->inner, real, flags, mode));
  if(rc == -1) {
    free(f->inner);
    f->inner = NULL;
  }
  return rc;
}

static int
r_close(struct _reent *r, void *fs) {
  rfile_t *f = fs;
  int rc = f->real->close_r ? CALL(f->real, "close", "", f->real->close_r(r, f->inner)) : 0;
  free(f->inner);
  f->inner = NULL;
  return rc;
}

static ssize_t
r_write(struct _reent *r, void *fs, const char *ptr, size_t len) {
  rfile_t *f = fs;
  NEED(f->real, write_r);
  return CALL(f->real, "write", "", f->real->write_r(r, f->inner, ptr, len));
}

static ssize_t
r_read(struct _reent *r, void *fs, char *ptr, size_t len) {
  rfile_t *f = fs;
  NEED(f->real, read_r);
  return CALL(f->real, "read", "", f->real->read_r(r, f->inner, ptr, len));
}

static off_t
r_seek(struct _reent *r, void *fs, off_t pos, int dir) {
  rfile_t *f = fs;
  NEED(f->real, seek_r);
  return CALL(f->real, "seek", "", f->real->seek_r(r, f->inner, pos, dir));
}

static int
r_fstat(struct _reent *r, void *fs, struct stat *st) {
  rfile_t *f = fs;
  NEED(f->real, fstat_r);
  return CALL(f->real, "fstat", "", f->real->fstat_r(r, f->inner, st));
}

static int
r_ftruncate(struct _reent *r, void *fs, off_t len) {
  rfile_t *f = fs;
  NEED(f->real, ftruncate_r);
  return CALL(f->real, "ftruncate", "", f->real->ftruncate_r(r, f->inner, len));
}

static int
r_fsync(struct _reent *r, void *fs) {
  rfile_t *f = fs;
  NEED(f->real, fsync_r);
  return CALL(f->real, "fsync", "", f->real->fsync_r(r, f->inner));
}

static int
r_fchmod(struct _reent *r, void *fs, mode_t mode) {
  rfile_t *f = fs;
  NEED(f->real, fchmod_r);
  return CALL(f->real, "fchmod", "", f->real->fchmod_r(r, f->inner, mode));
}

static long
r_fpathconf(struct _reent *r, void *fs, int name) {
  rfile_t *f = fs;
  NEED(f->real, fpathconf_r);
  return CALL(f->real, "fpathconf", "", f->real->fpathconf_r(r, f->inner, name));
}

/* ---------- paths ---------- */

// A drive's top folder is a folder, whatever its filesystem says about "/".
static void
root_stat(struct stat *st) {
  memset(st, 0, sizeof(*st));
  st->st_mode = S_IFDIR | 0777;
  st->st_nlink = 1;
}

static int
r_stat(struct _reent *r, const char *path, struct stat *st) {
  char real[PATH_LEN];
  int root;
  const devoptab_t *d = route(path, real, sizeof(real), &root);
  if(!d) {
    r->_errno = ENOENT;
    return -1;
  }
  NEED(d, stat_r);
  int rc = CALL(d, "stat", real, d->stat_r(r, real, st));
  if(rc && root) {
    root_stat(st);
    return 0;
  }
  return rc;
}

static int
r_lstat(struct _reent *r, const char *path, struct stat *st) {
  char real[PATH_LEN];
  int root;
  const devoptab_t *d = route(path, real, sizeof(real), &root);
  if(!d) {
    r->_errno = ENOENT;
    return -1;
  }
  int (*fn)(struct _reent *, const char *, struct stat *) = d->lstat_r ? d->lstat_r : d->stat_r;
  if(!fn) {
    r->_errno = ENOSYS;
    return -1;
  }
  int rc = CALL(d, "lstat", real, fn(r, real, st));
  if(rc && root) {
    root_stat(st);
    return 0;
  }
  return rc;
}

static int
r_unlink(struct _reent *r, const char *path) {
  ROUTE(path, real, d);
  NEED(d, unlink_r);
  return CALL(d, "unlink", real, d->unlink_r(r, real));
}

static int
r_chdir(struct _reent *r, const char *path) {
  ROUTE(path, real, d);
  NEED(d, chdir_r);
  return CALL(d, "chdir", real, d->chdir_r(r, real));
}

static int
r_mkdir(struct _reent *r, const char *path, int mode) {
  ROUTE(path, real, d);
  NEED(d, mkdir_r);
  return CALL(d, "mkdir", real, d->mkdir_r(r, real, mode));
}

static int
r_rmdir(struct _reent *r, const char *path) {
  ROUTE(path, real, d);
  NEED(d, rmdir_r);
  return CALL(d, "rmdir", real, d->rmdir_r(r, real));
}

static int
r_chmod(struct _reent *r, const char *path, mode_t mode) {
  ROUTE(path, real, d);
  NEED(d, chmod_r);
  return CALL(d, "chmod", real, d->chmod_r(r, real, mode));
}

static int
r_utimes(struct _reent *r, const char *path, const struct timeval times[2]) {
  ROUTE(path, real, d);
  NEED(d, utimes_r);
  return CALL(d, "utimes", real, d->utimes_r(r, real, times));
}

static int
r_statvfs(struct _reent *r, const char *path, struct statvfs *buf) {
  ROUTE(path, real, d);
  NEED(d, statvfs_r);
  return CALL(d, "statvfs", real, d->statvfs_r(r, real, buf));
}

static long
r_pathconf(struct _reent *r, const char *path, int name) {
  ROUTE(path, real, d);
  NEED(d, pathconf_r);
  return CALL(d, "pathconf", real, d->pathconf_r(r, real, name));
}

static ssize_t
r_readlink(struct _reent *r, const char *path, char *buf, size_t size) {
  ROUTE(path, real, d);
  NEED(d, readlink_r);
  return CALL(d, "readlink", real, d->readlink_r(r, real, buf, size));
}

// Two paths: both must land on the same device, or it is a move between drives.
static int
two(struct _reent *r, const char *a, const char *b, char *ra, char *rb, const devoptab_t **d) {
  const devoptab_t *da = route(a, ra, PATH_LEN, NULL), *db = route(b, rb, PATH_LEN, NULL);
  if(!da || !db) {
    r->_errno = ENOENT;
    return -1;
  }
  if(da != db) {
    r->_errno = EXDEV;  // the app copies and deletes instead, as across any two drives
    return -1;
  }
  *d = da;
  return 0;
}

static int
r_rename(struct _reent *r, const char *from, const char *to) {
  char ra[PATH_LEN], rb[PATH_LEN];
  const devoptab_t *d;
  if(two(r, from, to, ra, rb, &d)) return -1;
  NEED(d, rename_r);
  return CALL(d, "rename", ra, d->rename_r(r, ra, rb));
}

static int
r_link(struct _reent *r, const char *existing, const char *link) {
  char ra[PATH_LEN], rb[PATH_LEN];
  const devoptab_t *d;
  if(two(r, existing, link, ra, rb, &d)) return -1;
  NEED(d, link_r);
  return CALL(d, "link", ra, d->link_r(r, ra, rb));
}

static int
r_symlink(struct _reent *r, const char *target, const char *link) {
  char rb[PATH_LEN];
  const devoptab_t *d = route(link, rb, sizeof(rb), NULL);
  if(!d) {
    r->_errno = ENOENT;
    return -1;
  }
  NEED(d, symlink_r);
  return CALL(d, "symlink", rb, d->symlink_r(r, target, rb));
}

/* ---------- folders, and the drives in "/" ---------- */

typedef struct {
  const devoptab_t *real;
  DIR_ITER inner;
  bool real_done;
  int extra, extra_count;
  char extra_name[MAX_DRIVES][12];
} rdir_t;

static DIR_ITER *
r_diropen(struct _reent *r, DIR_ITER *state, const char *path) {
  rdir_t *dir = state->dirStruct;
  char real[PATH_LEN];
  const devoptab_t *d = route(path, real, sizeof(real), NULL);

  memset(dir, 0, sizeof(*dir));
  if(!d) {
    r->_errno = ENOENT;
    return NULL;
  }
  if(!d->diropen_r) {
    r->_errno = ENOSYS;
    return NULL;
  }
  char dev[16];
  snprintf(dev, sizeof(dev), "%.*s", (int)(strchr(real, ':') - real + 1), real);
  dir->real = d;
  dir->inner.device = FindDevice(dev);
  dir->inner.dirStruct = calloc(1, d->dirStateSize ? d->dirStateSize : 1);
  if(!dir->inner.dirStruct) {
    r->_errno = ENOMEM;
    return NULL;
  }
  if(!CALL(d, "diropen", real, d->diropen_r(r, &dir->inner, real))) {
    free(dir->inner.dirStruct);
    dir->inner.dirStruct = NULL;
    return NULL;
  }
  if(d == g_sd && (!strcmp(path, "/") || !path[0])) {
    mutexLock(&g_lock);
    for(u32 i = 0; i < g_count && dir->extra_count < MAX_DRIVES; i++) {
      snprintf(dir->extra_name[dir->extra_count++], sizeof(dir->extra_name[0]), "usb%d", g_vols[i].n);
    }
    mutexUnlock(&g_lock);
  }
  return state;
}

static int
r_dirnext(struct _reent *r, DIR_ITER *state, char *name, struct stat *st) {
  rdir_t *dir = state->dirStruct;
  if(!dir->real_done) {
    if(dir->real->dirnext_r && !CALL(dir->real, "dirnext", "", dir->real->dirnext_r(r, &dir->inner, name, st))) return 0;
    dir->real_done = true;
  }
  if(dir->extra < dir->extra_count) {
    strcpy(name, dir->extra_name[dir->extra++]);
    if(st) root_stat(st);
    return 0;
  }
  r->_errno = ENOENT;  // the end, as every device says it
  return -1;
}

static int
r_dirreset(struct _reent *r, DIR_ITER *state) {
  rdir_t *dir = state->dirStruct;
  dir->real_done = false;
  dir->extra = 0;
  NEED(dir->real, dirreset_r);
  return CALL(dir->real, "dirreset", "", dir->real->dirreset_r(r, &dir->inner));
}

static int
r_dirclose(struct _reent *r, DIR_ITER *state) {
  rdir_t *dir = state->dirStruct;
  int rc = 0;
  if(dir->real && dir->real->dirclose_r && dir->inner.dirStruct) rc = CALL(dir->real, "dirclose", "", dir->real->dirclose_r(r, &dir->inner));
  free(dir->inner.dirStruct);
  dir->inner.dirStruct = NULL;
  return rc;
}

static const devoptab_t g_router = {
    .name = "chiral",
    .structSize = sizeof(rfile_t),
    .open_r = r_open,
    .close_r = r_close,
    .write_r = r_write,
    .read_r = r_read,
    .seek_r = r_seek,
    .fstat_r = r_fstat,
    .stat_r = r_stat,
    .link_r = r_link,
    .unlink_r = r_unlink,
    .chdir_r = r_chdir,
    .rename_r = r_rename,
    .mkdir_r = r_mkdir,
    .dirStateSize = sizeof(rdir_t),
    .diropen_r = r_diropen,
    .dirreset_r = r_dirreset,
    .dirnext_r = r_dirnext,
    .dirclose_r = r_dirclose,
    .statvfs_r = r_statvfs,
    .ftruncate_r = r_ftruncate,
    .fsync_r = r_fsync,
    .deviceData = NULL,
    .chmod_r = r_chmod,
    .fchmod_r = r_fchmod,
    .rmdir_r = r_rmdir,
    .lstat_r = r_lstat,
    .utimes_r = r_utimes,
    .fpathconf_r = r_fpathconf,
    .pathconf_r = r_pathconf,
    .symlink_r = r_symlink,
    .readlink_r = r_readlink,
};

/* ---------- start, stop, list ---------- */

#if defined(__SWITCH2__)

/* The Switch 2: usbfs2rw, called as USB Tool's main() calls it -- init, one
   mount, then a poll about once a second (a drive plugged in is attached;
   while one is mounted the poll sends it a TEST UNIT READY, since unplugging
   one signals nothing), and at the end usbfs2_exit, which flushes and
   unmounts. USB Tool does this from its main loop; here a thread of our own
   does, so a start with no drive (usbfs2_init waits up to 2 s for one)
   doesn't hold up the app. Every call goes under g_call, like the router's,
   so a drive never goes away in the middle of one of them.

   What the library says goes to /switch/chiral-ftp/usb.log, replaced at
   every start, as USB Tool keeps its own: every usb:hs step while starting,
   then only events and errors. The message log is the user's. */

#define USB_LOG "sdmc:/switch/chiral-ftp/usb.log"

static Thread g_thread;
static UEvent g_quit;
static Mutex g_log_lock;
static FILE *g_log;

static void
lib_log(int level, const char *line) {
  mutexLock(&g_log_lock);
  if(g_log) {
    fprintf(g_log, "[%d] %s\n", level, line);
    fflush(g_log);
  }
  mutexUnlock(&g_log_lock);
}

static void
close_log(void) {
  mutexLock(&g_log_lock);
  if(g_log) fclose(g_log);
  g_log = NULL;
  mutexUnlock(&g_log_lock);
}

// INQUIRY's fixed-width text, without its padding.
static void
trimmed(char *out, size_t size, const char *in) {
  snprintf(out, size, "%s", in);
  for(size_t n = strlen(out); n && out[n - 1] == ' '; n--) out[n - 1] = 0;
}

// Under g_call: what usbfs2rw has mounted now, into the table.
static void
refresh(void) {
  vol_t vols[MAX_DRIVES];
  u32 count = 0;
  Usbfs2Drive d;
  char product[24], vendor[16];
  usbfs2_drive(&d);
  trimmed(product, sizeof(product), d.product);
  trimmed(vendor, sizeof(vendor), d.vendor);
  const char *what = product[0] ? product : vendor;
  const int total = usbfs2_volume_count();
  for(int i = 0; i < total && count < MAX_DRIVES; i++) {
    Usbfs2Volume v;
    if(usbfs2_volume(i, &v) || v.device[3] < '0' || v.device[3] > '9') continue;
    set_vol(&vols[count++], v.device[3] - '0', what, v.fs_name ? v.fs_name : "");
  }
  mutexLock(&g_lock);
  memcpy(g_vols, vols, count * sizeof(*vols));
  g_count = count;
  g_changes++;
  mutexUnlock(&g_lock);
}

static void
watch(void *arg) {
  (void)arg;
  rmutexLock(&g_call);
  int mounted = -1;
  const bool open = usbfs2_init(lib_log, 1) == 0;
  if(open) mounted = usbfs2_mount();
  usbfs2_set_verbosity(0);
  if(mounted >= 0) refresh();
  rmutexUnlock(&g_call);
  lib_log(0, !open          ? "chiral-ftp: no usb:hs session, so no USB drives this time"
             : mounted > 0  ? "chiral-ftp: drive mounted"
             : mounted == 0 ? "chiral-ftp: a drive, but no FAT32 or exFAT volume on it"
                            : "chiral-ftp: no drive yet; one plugged in is picked up within a second");
  const Waiter quit = waiterForUEvent(&g_quit);
  while(R_FAILED(waitSingle(quit, open ? 1000000000ULL : UINT64_MAX))) {
    rmutexLock(&g_call);
    if(usbfs2_poll()) refresh();
    rmutexUnlock(&g_call);
  }
}

void
usb_drives_start(void) {
  mutexInit(&g_lock);
  rmutexInit(&g_call);
  mutexInit(&g_log_lock);
  g_sd = GetDeviceOpTab("sdmc:");
  if(!g_sd) return;  // no SD card device: leave everything as it is
  mkdir("sdmc:/switch/chiral-ftp", 0777);
  g_log = fopen(USB_LOG, "w");
  ueventCreate(&g_quit, false);
  /* A big stack: USB Tool makes these calls on its main thread. */
  if(R_FAILED(threadCreate(&g_thread, watch, NULL, NULL, 0x20000, 0x2C, -2))) {
    lib_log(0, "chiral-ftp: couldn't start the USB thread");
    close_log();
    return;
  }
  const int router = AddDevice(&g_router);
  if(router < 0) {
    threadClose(&g_thread);
    close_log();
    return;
  }
  setDefaultDevice(router);
  threadStart(&g_thread);
  g_started = true;
}

void
usb_drives_stop(void) {
  if(!g_started) return;
  ueventSignal(&g_quit);
  threadWaitForExit(&g_thread);
  threadClose(&g_thread);
  rmutexLock(&g_call);
  usbfs2_exit();  // flushes the drive (SYNCHRONIZE CACHE) and unmounts it
  rmutexUnlock(&g_call);
  mutexLock(&g_lock);
  g_count = 0;
  mutexUnlock(&g_lock);
  close_log();
  g_started = false;
}

#else

static const char *
fs_name(u8 type) {
  switch(type) {
  case UsbHsFsDeviceFileSystemType_FAT12: return "FAT12";
  case UsbHsFsDeviceFileSystemType_FAT16: return "FAT16";
  case UsbHsFsDeviceFileSystemType_FAT32: return "FAT32";
  case UsbHsFsDeviceFileSystemType_exFAT: return "exFAT";
  case UsbHsFsDeviceFileSystemType_NTFS: return "NTFS";
  case UsbHsFsDeviceFileSystemType_EXT2: return "EXT2";
  case UsbHsFsDeviceFileSystemType_EXT3: return "EXT3";
  case UsbHsFsDeviceFileSystemType_EXT4: return "EXT4";
  default: return "";
  }
}

// Goldleaf's populate callback (drive/drive_Drives.cpp): a copy, under a lock.
static void
populate(const UsbHsFsDevice *devices, u32 count, void *user) {
  (void)user;
  mutexLock(&g_lock);
  g_count = 0;
  for(u32 i = 0; devices && i < count && g_count < MAX_DRIVES; i++) {
    int n = -1;
    if(sscanf(devices[i].name, "ums%d:", &n) != 1 || n < 0) continue;
    const char *what = devices[i].product_name[0] ? devices[i].product_name : devices[i].manufacturer;
    set_vol(&g_vols[g_count++], n, what, fs_name(devices[i].fs_type));
  }
  g_changes++;
  mutexUnlock(&g_lock);
}

void
usb_drives_start(void) {
  mutexInit(&g_lock);
  rmutexInit(&g_call);
  g_sd = GetDeviceOpTab("sdmc:");
  if(!g_sd) return;  // no SD card device: leave everything as it is
  // Goldleaf's drive::Initialize().
  const Result rc = usbHsFsInitialize(0);
  if(R_FAILED(rc)) return;
  usbHsFsSetPopulateCallback(populate, NULL);
  const int router = AddDevice(&g_router);
  if(router < 0) {
    usbHsFsExit();
    return;
  }
  setDefaultDevice(router);
  g_started = true;
}

void
usb_drives_stop(void) {
  if(!g_started) return;
  rmutexLock(&g_call);  // no call into a drive half-way through as it goes
  usbHsFsExit();
  rmutexUnlock(&g_call);
  mutexLock(&g_lock);
  g_count = 0;
  mutexUnlock(&g_lock);
  g_started = false;
}

#endif

int
usb_drives_list(usb_drive_t *out, int max) {
  int n = 0;
  mutexLock(&g_lock);
  for(u32 i = 0; i < g_count && n < max; i++, n++) {
    snprintf(out[n].path, sizeof(out[n].path), "/usb%d", g_vols[i].n);
    snprintf(out[n].label, sizeof(out[n].label), "%s", g_vols[i].label);
  }
  mutexUnlock(&g_lock);
  return n;
}

unsigned
usb_drives_changes(void) {
  mutexLock(&g_lock);
  const unsigned changes = g_changes;
  mutexUnlock(&g_lock);
  return changes;
}
