#pragma once

#include "ftp.h"
#include "strbuf.h"

#define QUEUE_DOWNLOAD 0
#define QUEUE_UPLOAD   1

/* One user action (the files marked and sent, a folder dropped...) is one
   batch: an "(all)" answer to a question applies to the rest of its batch.
   queue_add and fsjob_add take it; folders' contents inherit it. */
unsigned long queue_new_batch(void);

/* Adds a file or folder transfer. Folders are expanded by the worker. */
int queue_add(unsigned long batch, int direction, const ftp_server_t *server, const char *local,
              const char *remote, int is_dir, long long size, long long mtime);

/* ---------- "A file named ... already exists" ----------
   With the policy "Ask me" (POLICY_ASK), a transfer or a copy whose target
   exists waits for an answer here. The native UI and the web app both show
   the oldest question (ask_pending) and either may answer it (ask_answer). */
#define ASK_REPLACE 1
#define ASK_SKIP    2
#define ASK_KEEP    3  /* keep both: the new one gets the first free "name (n)" */

typedef struct ask_view {
  unsigned long id;      /* set by ask_conflict */
  unsigned long batch;
  char name[256];        /* the name asked about */
  char folder[512];      /* where it is */
  char keep_as[256];     /* what Keep duplicate would name the new one */
  long long have_size, have_mtime;  /* the one already there; -1: unknown */
  long long new_size, new_mtime;    /* the one arriving; -1: unknown */
  int open;              /* its batch has more to do: offer the "(all)" answers */
  int others;            /* other questions of its batch waiting (ask_pending) */
} ask_view_t;

/* Blocks the caller until someone answers, or the batch already has an
   "(all)" answer. Returns ASK_*; ASK_SKIP when *cancel turns non-zero or the
   app is leaving. */
int ask_conflict(ask_view_t *q, volatile int *cancel);
/* 1 and the oldest waiting question, or 0. */
int ask_pending(ask_view_t *out);
/* all: the same answer for every question of that batch, now and later. */
void ask_answer(unsigned long id, int choice, int all);
/* ,"ask":{...} for /api/poll, or nothing when no question waits. */
void ask_json(strbuf_t *b);

/* tab is "queued", "failed" or "done"; limit caps the items returned. */
void queue_json(strbuf_t *b, const char *tab, int limit);

/* id 0 applies to every matching item. */
int queue_cancel(unsigned long id);
int queue_retry(unsigned long id);
int queue_remove(unsigned long id);
void queue_clear(const char *tab);
void queue_set_paused(int paused);

/* Plain-struct view of the queue for the native UI. */
typedef struct queue_view {
  unsigned long id;
  int upload;
  int is_dir;
  int slot;
  int attempts;
  char state[12];
  long long size;
  long long done;
  double speed;
  char local[512];
  char remote[512];
  char error[200];
} queue_view_t;

typedef struct queue_stats {
  int queued;
  int failed;
  int done;
  int running;
  int workers;
  int paused;
  double speed;
  long long queued_bytes;
} queue_stats_t;

/* Copies up to max items of tab (running first) and the counters. */
int queue_snapshot(const char *tab, queue_view_t *out, int max, queue_stats_t *stats);

/* Starts workers up to the configured connection count. */
void queue_kick(void);

/* For leaving the app: nothing new starts, running transfers are canceled
   and idle workers leave now instead of half a minute from now. Only asks;
   queue_workers() turns 0 when the last one is gone. */
void queue_stop(void);
int queue_workers(void);
