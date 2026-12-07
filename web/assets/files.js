/* chiral-ftp web UI: the console file manager. Browse the console's storage, download
   files to this device, upload files and folders from it (buttons or drag and
   drop), and copy, move, rename or delete on the console. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var state = { path: "", entries: [], selected: new Set(), jobsFinished: -1, polling: false };
  var onComputer = false, onPhone = false, onTV = false;  // set from /api/state
  /* On Android the console wording, with "phone" (or "TV") for "console". */
  function phone(s) {
    return onTV ? s.replace(/console/g, "TV").replace(/Console/g, "TV")
                : s.replace(/console/g, "phone").replace(/Console/g, "Phone");
  }
  function dev(onConsole, onThisComputer) { return onComputer ? onThisComputer : onPhone ? phone(onConsole) : onConsole; }

  /* On a computer (platform "host") the page names this machine "this
     computer", not "the console": the console wording is the default in the
     page, and each such element carries its computer version. */
  function applyDevice() {
    if (onPhone) {
      document.querySelectorAll("[data-computer]").forEach(function (el) { el.textContent = phone(el.textContent); });
      document.querySelectorAll("[data-computer-title]").forEach(function (el) { el.title = phone(el.title); });
      return;
    }
    if (!onComputer) return;
    document.querySelectorAll("[data-computer]").forEach(function (el) { el.textContent = el.getAttribute("data-computer"); });
    document.querySelectorAll("[data-computer-title]").forEach(function (el) { el.title = el.getAttribute("data-computer-title"); });
  }


  /* ---------- helpers ---------- */

  function encode(params) {
    return Object.keys(params || {}).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
    }).join("&");
  }

  async function call(path, params, method) {
    var res;
    if (method === "GET") {
      var q = encode(params);
      res = await fetch(path + (q ? "?" + q : ""));
    } else {
      res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode(params)
      });
    }
    var data = await res.json();
    if (!data.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  function join(dir, name) {
    return (dir.charAt(dir.length - 1) === "/" ? dir : dir + "/") + name;
  }

  function parent(path) {
    if (!path || path === "/") return "/";
    var p = path.replace(/\/+$/, "");
    var i = p.lastIndexOf("/");
    return i <= 0 ? "/" : p.slice(0, i);
  }

  function fmtSize(n) {
    if (n == null || n < 0) return "";
    if (n < 1024) return n + " B";
    var units = ["KB", "MB", "GB", "TB"], v = n, i = -1;
    do { v /= 1024; i++; } while (v >= 1024 && i < 3);
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + " " + units[i];
  }

  function fmtDate(t) {
    if (t == null || t < 0) return "";
    var d = new Date(t * 1000), p = function (x) { return (x < 10 ? "0" : "") + x; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var toastTimer;
  function toast(msg, err) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "toast" + (err ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast hidden"; }, err ? 6000 : 3000);
  }

  function status(msg) { $("status-text").textContent = msg || ""; }

  /* ---------- listing ---------- */

  async function showDrives() {
    try {
      var data = await call("/api/local/roots", {}, "GET");
      state.path = "";
      state.entries = data.roots.map(function (r) {
        return { name: r.path, label: r.label, dir: 1, drive: 1, size: r.free, mtime: -1 };
      });
      state.selected.clear();
      render();
    } catch (e) { toast(e.message, true); }
  }

  async function open(path, keep) {
    try {
      var data = await call("/api/local/list", { path: path }, "GET");
      if (!keep || data.path !== state.path) state.selected.clear();
      state.path = data.path;
      state.free = data.free;
      state.entries = data.entries.slice().sort(function (a, b) {
        if (a.dir !== b.dir) return b.dir - a.dir;
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base", numeric: true });
      });
      var names = new Set(state.entries.map(function (e) { return e.name; }));
      state.selected.forEach(function (n) { if (!names.has(n)) state.selected.delete(n); });
      try { localStorage.setItem("chiral-files-path", state.path); } catch (e) { /* private mode */ }
      history.replaceState(null, "", "#" + encodeURI(state.path));
      render();
    } catch (e) { toast(e.message, true); }
  }

  function refresh() { return state.path ? open(state.path, true) : showDrives(); }

  function crumbs() {
    var c = $("crumbs");
    c.innerHTML = "";
    if (!state.path) { c.appendChild(el("span", null, "Choose a drive")); return; }
    var parts = state.path.split("/").filter(Boolean), acc = "";
    var root = el("a", null, "/");
    root.onclick = function () { open("/"); };
    c.appendChild(root);
    parts.forEach(function (p, i) {
      acc += "/" + p;
      var target = acc;
      if (i) c.appendChild(el("span", "sep", "/"));
      var a = el("a", null, p);
      a.onclick = function () { open(target); };
      c.appendChild(a);
    });
  }

  function render() {
    crumbs();
    var tbody = $("rows");
    tbody.innerHTML = "";
    $("btn-up").disabled = !state.path;
    $("btn-mkdir").disabled = $("btn-upload").disabled = !state.path;
    state.entries.forEach(function (e) {
      var tr = el("tr");
      if (state.selected.has(e.name)) tr.className = "selected";

      var tdc = el("td", "c-check");
      if (!e.drive) {
        var cb = el("input");
        cb.type = "checkbox";
        cb.checked = state.selected.has(e.name);
        cb.onclick = function (ev) { ev.stopPropagation(); toggle(e.name); };
        tdc.appendChild(cb);
      }
      tr.appendChild(tdc);

      var tdn = el("td", "c-name");
      var nm = el("div", "fm-name");
      nm.appendChild(el("span", "ico " + (e.dir ? "dir" : "file"), e.dir ? "📁" : "📄"));
      nm.appendChild(el("span", null, e.drive ? e.label : e.name));
      if (e.drive) nm.appendChild(el("span", "drive-label", e.name));
      nm.onclick = function () { activate(e); };
      tdn.appendChild(nm);
      tr.appendChild(tdn);

      tr.appendChild(el("td", "c-size", e.drive ? (e.size >= 0 ? fmtSize(e.size) + " free" : "") : e.dir ? "" : fmtSize(e.size)));
      tr.appendChild(el("td", "c-date", e.drive ? "" : fmtDate(e.mtime)));

      var tdm = el("td", "c-more");
      if (!e.drive) {
        var more = el("button", "btn small icon", "⋯");
        more.type = "button";
        more.title = "Actions";
        more.onclick = function (ev) { ev.stopPropagation(); itemMenu(e, more); };
        tdm.appendChild(more);
      }
      tr.appendChild(tdm);
      tbody.appendChild(tr);
    });
    $("empty").classList.toggle("hidden", state.entries.length > 0);
    var files = state.entries.filter(function (e) { return !e.dir; });
    var bytes = files.reduce(function (s, e) { return s + Math.max(0, e.size || 0); }, 0);
    status(state.path ? files.length + " files, " + (state.entries.length - files.length) + " folders · " + fmtSize(bytes) +
      (state.free >= 0 ? " · " + fmtSize(state.free) + " free" : "") : "");
    selbar();
  }

  function activate(e) {
    if (e.drive) return open(e.name);
    if (e.dir) return open(join(state.path, e.name));
    download([join(state.path, e.name)]);
  }

  function toggle(name) {
    if (state.selected.has(name)) state.selected.delete(name);
    else state.selected.add(name);
    render();
  }

  function selbar() {
    var n = state.selected.size;
    $("selbar").classList.toggle("hidden", n === 0);
    $("sel-count").textContent = n + " selected";
    $("check-all").checked = n > 0 && n === state.entries.filter(function (e) { return !e.drive; }).length;
    var onlyFiles = Array.from(state.selected).every(function (name) {
      var e = state.entries.find(function (x) { return x.name === name; });
      return e && !e.dir;
    });
    $("sel-download").disabled = !onlyFiles;
    $("sel-download").title = onlyFiles ? "" : "Folders can't be downloaded; select files";
  }

  function selectedPaths() {
    return Array.from(state.selected).map(function (n) { return join(state.path, n); });
  }

  /* ---------- actions ---------- */

  function download(paths) {
    // One hidden link per file; browsers ask once to allow several downloads.
    paths.forEach(function (p, i) {
      setTimeout(function () {
        var a = document.createElement("a");
        a.href = "/api/fs/download?" + encode({ path: p });
        a.download = "";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, i * 400);
    });
  }

  async function mkdir() {
    var name = prompt("New folder name", "New folder");
    if (!name) return;
    if (name.indexOf("/") >= 0) return toast("A name can't contain /", true);
    try {
      await call("/api/local/mkdir", { path: join(state.path, name) });
      toast("Created " + name);
      refresh();
    } catch (e) { toast(e.message, true); }
  }

  async function renameItem(e) {
    var name = prompt("Rename \"" + e.name + "\" to", e.name);
    if (!name || name === e.name) return;
    if (name.indexOf("/") >= 0) return toast("A name can't contain /", true);
    try {
      await call("/api/local/rename", { from: join(state.path, e.name), to: join(state.path, name) });
      refresh();
    } catch (err) { toast(err.message, true); }
  }

  // deep: a folder and everything inside it.
  async function chmodItem(e, deep) {
    var cur = e.perm && e.perm.length === 4 ? e.perm.slice(1) : "644";
    var mode = prompt((deep ? "Permissions for \"" + e.name + "\" and everything inside (octal, e.g. 755; folders keep x wherever there is r)"
                            : "Permissions for \"" + e.name + "\" (octal, e.g. 755)"), cur);
    if (!mode) return;
    if (!/^[0-7]{3,4}$/.test(mode)) return toast("Use an octal mode like 755", true);
    try {
      await call("/api/local/chmod", { path: join(state.path, e.name), mode: mode, recursive: deep ? 1 : 0 });
      refresh();
    } catch (err) { toast(err.message, true); }
  }

  async function remove(paths) {
    var what = paths.length === 1 ? "\"" + paths[0].split("/").pop() + "\"" : paths.length + " items";
    if (!confirm("Permanently delete " + what + dev(" from the console", " from this computer") + "? Folders are deleted with everything inside.")) return;
    try {
      await call("/api/local/delete", { paths: paths.join("\n") });
      toast("Deleted " + what);
    } catch (e) { toast(e.message, true); }
    state.selected.clear();
    refresh();
  }

  var menuOpen = null;
  function closeMenu() { $("menu").classList.add("hidden"); menuOpen = null; }

  function itemMenu(e, anchor) {
    var m = $("menu");
    m.innerHTML = "";
    var path = join(state.path, e.name);
    var items = [];
    if (e.dir) items.push(["Open", function () { open(path); }]);
    else items.push(["Download", function () { download([path]); }]);
    items.push(["Rename", function () { renameItem(e); }]);
    items.push(["Copy to…", function () { pick([path], false); }]);
    items.push(["Move to…", function () { pick([path], true); }]);
    items.push(["Change permissions", function () { chmodItem(e, false); }]);
    if (e.dir && !e.link) items.push(["Change permissions recursively", function () { chmodItem(e, true); }]);
    items.push(["Delete", function () { remove([path]); }, true]);
    items.forEach(function (it) {
      var b = el("button", it[2] ? "danger" : null, it[0]);
      b.type = "button";
      b.onclick = function () { closeMenu(); it[1](); };
      m.appendChild(b);
    });
    var r = anchor.getBoundingClientRect();
    m.classList.remove("hidden");
    var left = Math.min(r.right - m.offsetWidth, window.innerWidth - m.offsetWidth - 8);
    var top = r.bottom + 4;
    if (top + m.offsetHeight > window.innerHeight - 8) top = r.top - m.offsetHeight - 4;
    m.style.left = Math.max(8, left) + "px";
    m.style.top = Math.max(8, top) + "px";
    menuOpen = m;
  }

  /* ---------- copy / move: folder picker ---------- */

  var picker = { path: "/", paths: [], move: false };

  async function pickerOpen(path) {
    try {
      var list = $("pick-list");
      var data;
      if (!path) {
        data = await call("/api/local/roots", {}, "GET");
        picker.path = "";
        list.innerHTML = "";
        data.roots.forEach(function (r) { list.appendChild(pickerItem(r.label + "  (" + r.path + ")", r.path)); });
      } else {
        data = await call("/api/local/list", { path: path }, "GET");
        picker.path = data.path;
        list.innerHTML = "";
        data.entries.filter(function (e) { return e.dir; })
          .sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: "base" }); })
          .forEach(function (e) { list.appendChild(pickerItem(e.name, join(data.path, e.name))); });
        if (!list.children.length) list.appendChild(el("li", "muted", "No folders here"));
      }
      $("pick-path").textContent = picker.path || "Choose a drive";
      $("pick-ok").disabled = !picker.path;
    } catch (e) { toast(e.message, true); }
  }

  function pickerItem(label, path) {
    var li = el("li");
    li.appendChild(el("span", "ico", "📁"));
    li.appendChild(el("span", null, label));
    li.onclick = function () { pickerOpen(path); };
    return li;
  }

  function pick(paths, move) {
    picker.paths = paths;
    picker.move = move;
    $("picker-title").textContent = (move ? "Move " : "Copy ") + (paths.length === 1 ? "\"" + paths[0].split("/").pop() + "\"" : paths.length + " items") + " to";
    $("pick-ok").textContent = move ? "Move here" : "Copy here";
    $("picker").classList.remove("hidden");
    pickerOpen(state.path || "");
  }

  async function pickConfirm() {
    $("picker").classList.add("hidden");
    try {
      await call("/api/fs/copy", { paths: picker.paths.join("\n"), target: picker.path, move: picker.move ? 1 : 0 });
      state.selected.clear();
      render();
      pollJobs();
    } catch (e) { toast(e.message, true); }
  }

  /* ---------- copy progress ---------- */

  async function pollJobs() {
    if (state.polling) return;
    state.polling = true;
    try {
      for (;;) {
        var j = await call("/api/fs/jobs", {}, "GET");
        if (state.jobsFinished >= 0 && j.finished !== state.jobsFinished) {
          if (j.failed && j.error && j.finished - state.jobsFinished === 1) toast(j.error, true);
          refresh();
        }
        state.jobsFinished = j.finished;
        consoleAsk(j.ask);
        var show = j.running || j.queued;
        $("job").classList.toggle("hidden", !show);
        if (!show) break;
        var pct = j.total > 0 ? Math.min(100, Math.round(j.done * 100 / j.total)) : 0;
        $("job-bar").style.width = pct + "%";
        $("job-text").textContent = (j.move ? "Moving " : "Copying ") + j.current + " to " + j.target + " · " + pct + "% · " +
          fmtSize(j.done) + " of " + fmtSize(j.total) + (j.speed > 0 ? " · " + fmtSize(j.speed) + "/s" : "") +
          (j.queued ? " · " + j.queued + " more waiting" : "");
        await new Promise(function (r) { setTimeout(r, 700); });
      }
    } catch (e) { /* the server went away */ }
    state.polling = false;
  }

  /* ---------- "A file named ... already exists" ----------
     The question the console's own screen asks too (app/ui.cpp, ConflictAsk).
     The console's copies and moves bring theirs with their progress
     (/api/fs/jobs: "ask"), answered at /api/ask by whichever screen answers
     first; uploads from this page ask here. q: name, folder, keep_as,
     have_size, have_mtime, new_size, new_mtime, open (the "(all)" answers
     mean something) and others; done(choice, all). */

  var policy = 4;      // Settings > When the file already exists (/api/state); 4: Ask me
  var askBox = null;   // the question showing: { id (the console's), back, box, skip }

  function describe(size, mtime) {
    return [fmtSize(size), mtime > 0 ? fmtDate(mtime) : ""].filter(Boolean).join(", ") || "?";
  }

  function existsDialog(q, done) {
    closeExists();
    var back = el("div", "modal-back exists-back"), box = el("div", "modal exists");
    box.setAttribute("role", "dialog");
    var head = el("div", "modal-head");
    head.appendChild(el("span", null, "A file named \"" + q.name + "\" already exists"));
    box.appendChild(head);
    var body = el("div", "exists-body");
    body.appendChild(el("p", null, "In " + q.folder + ". Do you want to replace it?"));
    body.appendChild(el("small", null, "Already there: " + describe(q.have_size, q.have_mtime) + " · New: " + describe(q.new_size, q.new_mtime)));
    if (q.keep_as) body.appendChild(el("small", null, "Keep duplicate saves the new one as \"" + q.keep_as + "\"."));
    if (q.others > 0) body.appendChild(el("small", null, "Other files with this problem: " + q.others));
    box.appendChild(body);
    var choices = el("div", "exists-choices" + (q.open ? " two" : ""));
    var list = [["Replace", "replace", false, "danger"]];
    if (q.open) list.push(["Replace (all)", "replace", true, "danger"]);
    list.push(["Skip", "skip", false, ""]);
    if (q.open) list.push(["Skip (all)", "skip", true, ""]);
    if (q.keep_as) {
      list.push(["Keep duplicate", "keep", false, "primary"]);
      if (q.open) list.push(["Keep duplicates (all)", "keep", true, "primary"]);
    }
    list.forEach(function (b) {
      var btn = el("button", "btn" + (b[3] ? " " + b[3] : ""), b[0]);
      btn.type = "button";
      btn.onclick = function () { closeExists(); done(b[1], b[2]); };
      choices.appendChild(btn);
    });
    box.appendChild(choices);
    document.body.appendChild(back);
    document.body.appendChild(box);
    askBox = { id: q.id || 0, back: back, box: box, skip: function () { closeExists(); done("skip", false); } };
  }

  function closeExists() {
    if (!askBox) return;
    askBox.back.remove();
    askBox.box.remove();
    askBox = null;
  }

  // The console's question: up while it waits, gone once answered anywhere.
  function consoleAsk(q) {
    if (!q) {
      if (askBox && askBox.id) closeExists();
      return;
    }
    if (askBox && (askBox.id === q.id || !askBox.id)) return;  // showing it, or one of this page's own
    existsDialog(q, function (choice, all) {
      call("/api/ask", { id: q.id, choice: choice, all: all ? 1 : 0 }).catch(function () {});
    });
  }

  /* ---------- uploads from this device ---------- */

  var uploadQueue = [], uploading = false;

  function queueUploads(files) {
    if (!state.path) return toast(dev("Open a folder on the console first", "Open a folder first"), true);
    queueItems(Array.prototype.map.call(files, function (f) { return { file: f, rel: "" }; }), state.path);
  }

  /* items: { file, rel }, rel being the folder it goes in under dir ("" for
     dir itself, "Photos/2026" for a folder's contents). Each folder they go
     into is listed first, once: a name already there is a question
     (existsDialog), and knowing them all up front says how many there are. */
  async function queueItems(items, dir) {
    var batch = { all: null, conflicts: 0 }, listed = {};
    var targets = new Set(items.map(function (it) { return it.rel ? join(dir, it.rel) : dir; }));
    for (var t of targets) {
      listed[t] = new Map();
      try {
        var data = await call("/api/local/list", { path: t }, "GET");
        data.entries.forEach(function (e) { listed[t].set(e.name, e); });
      } catch (e) { /* nothing there yet */ }
    }
    items.forEach(function (it) {
      var row = el("div", "fm-up");
      var bar = el("div", "bar");
      var fill = el("div");
      bar.appendChild(fill);
      var shown = it.rel ? it.rel + "/" + it.file.name : it.file.name;
      var label = el("span", null, shown + " · waiting");
      row.appendChild(bar);
      row.appendChild(label);
      $("uploads").appendChild(row);
      var target = it.rel ? join(dir, it.rel) : dir;
      var have = listed[target].get(it.file.name) || null;
      if (have) batch.conflicts++;
      uploadQueue.push({ file: it.file, shown: shown, dir: target, row: row, fill: fill, label: label,
                         have: have, taken: listed[target], batch: batch });
    });
    $("uploads").classList.remove("hidden");
    if (!uploading) nextUpload();
  }

  /* What Keep duplicate would call it: the server picks the same free name. */
  function freeName(name, taken) {
    var dot = name.lastIndexOf("."), stem = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : "";
    for (var n = 1; n < 1000; n++) {
      var alt = stem + " (" + n + ")" + ext;
      if (!taken.has(alt)) return alt;
    }
    return "";
  }

  /* Folders: their folders are made on the console first, outermost first,
     then their files go in. The upload API writes into a folder that exists.
     A folder that is already there is fine (its files are added to it), so a
     failed mkdir doesn't stop anything: if it really couldn't be made, each of
     its files says so. dirs: the folders to make, relative to the open folder
     (a dropped empty folder is in it too); items as for queueItems. */
  async function queueTree(items, dirs) {
    if (!state.path) return toast(dev("Open a folder on the console first", "Open a folder first"), true);
    var dir = state.path, all = new Set(dirs || []);
    items.forEach(function (it) {
      var parts = it.rel ? it.rel.split("/") : [];
      for (var i = 1; i <= parts.length; i++) all.add(parts.slice(0, i).join("/"));
    });
    var make = Array.from(all).sort(function (a, b) { return a.split("/").length - b.split("/").length || (a < b ? -1 : 1); });
    for (var i = 0; i < make.length; i++) {
      try { await call("/api/local/mkdir", { path: join(dir, make[i]) }); } catch (e) { /* already there, or its files say why */ }
    }
    if (make.length && dir === state.path) refresh();
    if (items.length) queueItems(items, dir);
  }

  /* What a drop holds, walked: the folders in it come as entries, whose
     contents are read in batches (readEntries answers at most 100 at a time,
     then an empty batch). Unreadable items are skipped. */
  async function walkDrop(entries) {
    var out = { items: [], dirs: [] };
    function fileOf(entry) { return new Promise(function (res, rej) { entry.file(res, rej); }); }
    function readAll(reader) {
      return new Promise(function (res, rej) {
        var all = [];
        (function next() {
          reader.readEntries(function (batch) {
            if (!batch.length) return res(all);
            all = all.concat(Array.prototype.slice.call(batch));
            next();
          }, rej);
        })();
      });
    }
    async function visit(entry, rel) {
      try {
        if (entry.isFile) {
          out.items.push({ file: await fileOf(entry), rel: rel });
        } else if (entry.isDirectory) {
          var here = rel ? rel + "/" + entry.name : entry.name;
          out.dirs.push(here);
          var kids = await readAll(entry.createReader());
          for (var i = 0; i < kids.length; i++) await visit(kids[i], here);
        }
      } catch (e) { /* unreadable: skipped */ }
    }
    for (var i = 0; i < entries.length; i++) await visit(entries[i], "");
    return out;
  }

  /* The folder picker's files carry their path inside the folder picked
     ("Photos/2026/a.jpg"): the folder part is where each one goes. */
  function pickedFolder(files) {
    return Array.prototype.map.call(files, function (f) {
      var p = f.webkitRelativePath || f.name;
      return { file: f, rel: p.lastIndexOf("/") > 0 ? p.slice(0, p.lastIndexOf("/")) : "" };
    });
  }

  function nextUpload() {
    var u = uploadQueue.shift();
    if (!u) {
      uploading = false;
      setTimeout(function () {
        if (!uploading) {
          $("uploads").querySelectorAll(".fm-up.done").forEach(function (r) { r.remove(); });
          if (!$("uploads").children.length) $("uploads").classList.add("hidden");
        }
      }, 4000);
      return;
    }
    uploading = true;
    if (!u.have) return send(u, false);
    /* The name is taken: the policy in Settings, or the question, or the
       batch's "(all)" answer. Resume can't happen from a browser: it keeps
       both, as these uploads always did. */
    u.batch.conflicts--;  // this one: what's left is what "(all)" would cover
    var choice = policy === 1 ? "replace" : policy === 2 ? "skip" : policy === 4 ? u.batch.all : "keep";
    if (choice) return decided(u, choice);
    var keepAs = freeName(u.file.name, u.taken);
    existsDialog({
      name: u.file.name, folder: u.dir, keep_as: keepAs,
      have_size: u.have.dir ? -1 : u.have.size, have_mtime: u.have.mtime,
      new_size: u.file.size, new_mtime: Math.floor(u.file.lastModified / 1000),
      open: u.batch.conflicts > 0, others: u.batch.conflicts
    }, function (c, all) {
      if (all) u.batch.all = c;
      decided(u, c);
    });
  }

  function decided(u, choice) {
    if (choice === "skip") {
      u.row.classList.add("done");
      u.label.textContent = u.shown + " · skipped (already there)";
      return nextUpload();
    }
    send(u, choice === "replace");
  }

  function send(u, replace) {
    var xhr = new XMLHttpRequest();
    var started = Date.now();
    xhr.open("PUT", "/api/fs/upload?" + encode({ dir: u.dir, name: u.file.name, overwrite: replace ? 1 : 0 }));
    xhr.upload.onprogress = function (ev) {
      if (!ev.lengthComputable) return;
      var pct = Math.round(ev.loaded * 100 / ev.total);
      var secs = (Date.now() - started) / 1000;
      u.fill.style.width = pct + "%";
      u.label.textContent = u.shown + " · " + pct + "% · " + fmtSize(ev.loaded) + " of " + fmtSize(ev.total) +
        (secs > 0.5 ? " · " + fmtSize(ev.loaded / secs) + "/s" : "");
    };
    xhr.onload = function () {
      var data = {};
      try { data = JSON.parse(xhr.responseText); } catch (e) { /* not JSON */ }
      if (xhr.status === 200 && data.ok) {
        u.row.classList.add("done");
        u.fill.style.width = "100%";
        u.label.textContent = data.path.split("/").pop() + " · uploaded (" + fmtSize(data.size) + ")";
        if (u.dir === state.path || parent(u.dir) === state.path) refresh();
      } else {
        u.row.classList.add("failed");
        u.label.textContent = u.shown + " · failed: " + (data.error || "HTTP " + xhr.status);
      }
      nextUpload();
    };
    xhr.onerror = function () {
      u.row.classList.add("failed");
      u.label.textContent = u.shown + " · failed: connection lost";
      nextUpload();
    };
    xhr.send(u.file);
  }

  /* ---------- wiring ---------- */

  $("btn-drives").onclick = showDrives;
  $("btn-up").onclick = function () { if (state.path) open(state.path === "/" ? "/" : parent(state.path)); };
  $("btn-refresh").onclick = refresh;
  $("btn-mkdir").onclick = mkdir;
  $("btn-upload").onclick = function () { $("file-input").click(); };
  $("file-input").onchange = function () { queueUploads(this.files); this.value = ""; };
  $("btn-upload-folder").onclick = function () { $("folder-input").click(); };
  $("folder-input").onchange = function () { queueTree(pickedFolder(this.files)); this.value = ""; };
  $("check-all").onclick = function () {
    if (this.checked) state.entries.forEach(function (e) { if (!e.drive) state.selected.add(e.name); });
    else state.selected.clear();
    render();
  };
  $("sel-download").onclick = function () { download(selectedPaths()); };
  $("sel-copy").onclick = function () { pick(selectedPaths(), false); };
  $("sel-move").onclick = function () { pick(selectedPaths(), true); };
  $("sel-delete").onclick = function () { remove(selectedPaths()); };
  $("sel-clear").onclick = function () { state.selected.clear(); render(); };
  $("pick-up").onclick = function () { pickerOpen(picker.path && picker.path !== "/" ? parent(picker.path) : ""); };
  $("pick-ok").onclick = pickConfirm;
  $("job-cancel").onclick = function () { call("/api/fs/cancel", {}).catch(function () {}); };
  document.querySelectorAll("[data-close]").forEach(function (b) {
    b.onclick = function () { $("picker").classList.add("hidden"); };
  });
  document.addEventListener("click", function (ev) { if (menuOpen && !menuOpen.contains(ev.target)) closeMenu(); });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (askBox) return askBox.skip();  // Escape: leave this one alone
      closeMenu();
      $("picker").classList.add("hidden");
    }
    if (ev.key === "Backspace" && document.activeElement === document.body && state.path) $("btn-up").click();
  });

  // Drag and drop files from this device onto the page.
  var dragDepth = 0;
  function hasFiles(ev) { return ev.dataTransfer && Array.prototype.indexOf.call(ev.dataTransfer.types, "Files") >= 0; }
  document.addEventListener("dragenter", function (ev) {
    if (!hasFiles(ev)) return;
    ev.preventDefault();
    dragDepth++;
    $("drop-target").textContent = state.path || "a folder (open one first)";
    $("drop").classList.remove("hidden");
  });
  document.addEventListener("dragover", function (ev) { if (hasFiles(ev)) ev.preventDefault(); });
  document.addEventListener("dragleave", function () {
    if (--dragDepth <= 0) { dragDepth = 0; $("drop").classList.add("hidden"); }
  });
  document.addEventListener("drop", function (ev) {
    if (!hasFiles(ev)) return;
    ev.preventDefault();
    dragDepth = 0;
    $("drop").classList.add("hidden");
    // Folders come only as entries, which must be taken now, inside the
    // drop event; dataTransfer.files would give each folder as one empty item.
    var entries = [];
    Array.prototype.forEach.call(ev.dataTransfer.items || [], function (it) {
      var entry = it.kind === "file" && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null;
      if (entry) entries.push(entry);
    });
    if (!entries.some(function (e) { return e.isDirectory; })) return queueUploads(ev.dataTransfer.files);
    if (!state.path) return toast(dev("Open a folder on the console first", "Open a folder first"), true);
    walkDrop(entries).then(function (found) { queueTree(found.items, found.dirs); });
  });

  // Start in the folder from the address (files.html#/switch/x), else the last
  // one. A remembered path has to still look like a path: an older build
  // stored what the server resolved, which on a Switch came back with a
  // device prefix ("sdmc:/..."), and feeding that back gives "Invalid path"
  // on every load until someone clears the browser's storage.
  var last = location.hash.length > 1 ? decodeURI(location.hash.slice(1)) : null;
  try { if (!last) last = localStorage.getItem("chiral-files-path"); } catch (e) { /* private mode */ }
  if (last && last.charAt(0) !== "/") {
    last = null;
    try { localStorage.removeItem("chiral-files-path"); } catch (e) { /* private mode */ }
  }
  if (last) open(last).then(function () { if (!state.path) showDrives(); });
  else showDrives();
  pollJobs();
  call("/api/state", {}, "GET").then(function (st) {
    onComputer = st.platform === "host";
    onPhone = st.platform === "android";
    onTV = st.kind === "androidtv";
    if (st.settings && st.settings.policy != null) policy = st.settings.policy;
    applyDevice();
  }).catch(function () { /* the console wording stays */ });
})();
