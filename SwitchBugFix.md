# Switch bug fix — the "crash on reopen" / detached-server-thread corruption

## Symptom

On the Switch (hbmenu / hbloader), launch chiral-ftp, **close it, and launch it
again** — it crashes. Sometimes it takes down hbmenu or the whole Atmosphère
session instead of just the app. Launching any *other* homebrew in between is
fine; a reboot clears it. It's intermittent: some reopens work.

Atmosphère crash reports point at an allocation deep in startup
(`nvInitialize → tmemCreate → memset(NULL)`, a `Data Abort` writing to `0x0`),
which makes it look like a graphics bug. It isn't.

## Root cause

Two facts combine:

1. **nx-hbloader reuses one process and one heap across launches.** When you run
   homebrew, hbloader loads it into *its own* process; when the app returns from
   `main`, hbloader loads the next app (or hbmenu) **into that same process and
   heap** — it is not a fresh one. (That's why every crash report's process name
   is `hbloader`.)

2. **The server threads were `pthread_detach`'d and never joined.** `ftpd`,
   `sftpd`, `discovery` and the web server each run an accept/listen thread
   created with `pthread_detach(...)`, and their `*_stop()` functions only *set a
   flag*. The exit path (`app/main.cpp`) then waited on the `*_running()` flags
   for up to 4 s and, if something was still up, "let the exit happen anyway."

The `*_running()` flag flips to 0 **near the end of the thread, not when the
thread has actually terminated.** A detached thread can't be joined, so nothing
ever *waited* for it to finish. So `main` returned while a listener was still
winding down — closing its socket, draining clients, `MHD_stop_daemon`, final
cleanup. hbloader then loaded the next app over that still-running thread's
memory, and the thread kept scribbling into the **heap the next launch was about
to use**. The next launch's first big allocation then got a corrupted heap and
returned `NULL`.

For a GUI homebrew the first big allocation is `nvInitialize`'s transfer memory,
so that's where it died — the graphics code was just the first victim, not the
cause. The app's own exit comment already described the mechanism exactly:

> *Any thread of ours still alive at that point is reading objects as they are
> being destroyed… which is why leaving the full app crashed while the UI-only
> build (no engine, no threads) exited cleanly.*

### Why it fit every observation

- **Intermittent** — a race: it depended on whether a detached thread happened to
  still be finishing when the next launch grabbed memory.
- **Only chiral-ftp (and its fork, Seed7)** — ordinary homebrew don't run
  detached listening-server threads.
- **Shrinking allocations never helped** — the heap wasn't *full*, it was
  *corrupted by a live thread*.
- Isolation testing confirmed it: a build with sockets but **no listening
  server** reopened cleanly; enabling **any one of** ftp / sftp / web / discovery
  reintroduced the crash; starting the web server from the UI mid-session did
  too. The listener thread was the variable, every time.

This is the same class of bug as PPSSPP's second-launch crash from the Homebrew
Menu (switchbrew/hbloader reuses the heap; an unjoined worker thread corrupts
it): https://github.com/hrydgard/ppsspp/issues/21063

## The fix

Make every server thread **joinable** (not detached) and **join it before `main`
returns**, so no thread can outlive the process hbloader reuses.

The subtlety is *where* to join. `*_stop()` must stay non-blocking and
callable from anywhere — `websrv_stop()` in particular is also called from the
web UI's own server thread, where joining the serve thread would **deadlock**
(a thread joining its own owner). So the design is:

- **`*_stop()` only asks** (sets the stop flag) — unchanged, safe from any thread.
- **New `*_join()` functions wait** (`pthread_join`), and are called **only from
  the exit/main thread**, after the existing "ask + pump for a few hundred ms"
  wait. The pump loop lets the threads wind down; the joins then guarantee they
  are gone (returning promptly, since they've already stopped).

The FTP/SFTP listeners also spawn one thread per client connection, also
detached. Those are made joinable too: their handles are tracked per slot, the
listener **reaps the previous client when a slot is reused**, and it **joins all
remaining clients** after draining their sockets at shutdown — so neither a
listener nor a client thread can linger.

### Files changed

| File | Change |
|---|---|
| `engine/ftpd.c` | Listener + per-client threads joinable; `listen_main` reaps/joins clients; `ftpd_stop()` asks; new `ftpd_join()`. |
| `engine/sftpd.c` | Same as ftpd. `sftpd_stop()` asks; new `sftpd_join()`. |
| `engine/discovery.c` | Responder thread joinable; `discovery_stop()` asks; new `discovery_join()`. |
| `web/websrv.c` | Serve thread joinable (reaped on restart); `websrv_stop()` asks; new `websrv_join()` for the exit thread only (avoids the MHD self-join deadlock). |
| `engine/ftpd.h`, `engine/sftpd.h`, `engine/discovery.h`, `web/websrv.h` | Declare the `*_join()` functions. |
| `web/stub/websrv_stub.c` | Stub `websrv_join()` for `CHIRAL_NO_WEB` builds. |
| `app/main.cpp` | After the existing stop-asks + pump-wait, call `ftpd_join()`, `SFTPD_JOIN()`, `websrv_join()`, `discovery_join()` (added the `SFTPD_JOIN` macro alongside `SFTPD_STOP`). |

No behaviour changes for a running server — only the shutdown path waits properly
now. The exit stays bounded: listeners notice the stop flag within ~300 ms
(polled `accept`) and their client drains are already time-bounded.

## Known remaining latent case

`engine/queue.c`'s transfer workers (the **client** side) are also created
`PTHREAD_CREATE_DETACHED` (`queue.c:683`). They weren't the cause of the reopen
crash — they only run during an active transfer, and the exit already waits on
`queue_workers()` — but they share the same detached-and-only-flag-waited
pattern and could be hardened the same way (joinable handles per slot, joined at
`queue_stop()`/exit) if a transfer-at-exit ever proves able to linger.

## Verifying on device

Reboot (to clear any already-poisoned state), launch chiral-ftp, use a server
(connect over FTP, or start the web UI), then **close → reopen** several times.
It should reopen cleanly every time.
