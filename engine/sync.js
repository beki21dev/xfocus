/* sync.js: keeps progress the same on every device through Supabase.
   Three-way merge: this device, the cloud, and what both had at the last sync. */
(function () {
  'use strict';
  var URL_ = 'https://mgwwhygivwilumqqklyw.supabase.co', KEY = 'sb_publishable_w0mReKtrWkDPSUxMQyyfGA_F3rmCAM7';
  var SE = window.SE, app = document.getElementById('app'), busy = false, msg = '';

  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join() + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join() + '}';
    return String(JSON.stringify(v));
  }
  function same(a, b) { return canon(a) === canon(b); }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function idList(v) { return Array.isArray(v) && v.every(function (x) { return x && x.id != null; }); }
  function byId(a) { var o = {}; (a || []).forEach(function (x) { o[x.id] = x; }); return o; }

  function merge(base, mine, theirs) {
    if (same(mine, theirs) || same(theirs, base)) return mine;
    if (same(mine, base)) return theirs;
    if (mine === undefined) return theirs;
    if (theirs === undefined) return mine;
    if (idList(mine) && idList(theirs)) {
      var m = merge(byId(base), byId(mine), byId(theirs));
      return Object.keys(m).map(function (k) { return m[k]; });
    }
    if (isObj(mine) && isObj(theirs)) {
      if (mine.last && theirs.last && mine.n != null) return theirs.last > mine.last ? theirs : mine; /* memory card: latest answer wins */
      var out = {}, b = isObj(base) ? base : {};
      Object.keys(Object.assign({}, theirs, mine)).forEach(function (k) {
        var v = merge(b[k], mine[k], theirs[k]); if (v !== undefined) out[k] = v;
      });
      return out;
    }
    if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
    return mine;
  }

  function readLocal() {
    var d = { packs: get('se2:packs') || [], final: get('se2:final') || {}, progress: {} };
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i); if (k.indexOf('se2:p:') === 0) d.progress[k.slice(6)] = get(k);
    }
    return d;
  }
  function writeLocal(d) {
    var old = readLocal();
    Object.keys(old.progress).forEach(function (id) { if (!d.progress[id]) localStorage.removeItem('se2:p:' + id); });
    Object.keys(d.progress).forEach(function (id) { set('se2:p:' + id, d.progress[id]); });
    set('se2:packs', d.packs); set('se2:final', d.final);
  }

  function call(path, opt, token) {
    var h = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, opt.headers);
    if (token) h.Authorization = 'Bearer ' + token;
    return fetch(URL_ + path, { method: opt.method || 'GET', headers: h, body: opt.body && JSON.stringify(opt.body), cache: 'no-store' })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = t ? JSON.parse(t) : null;
          if (!r.ok) { var e = new Error((j && (j.msg || j.message || j.error_description)) || 'Error ' + r.status); e.status = r.status; throw e; }
          return j;
        });
      });
  }
  function keep(s) { set('se2:sync', { at: s.access_token, rt: s.refresh_token, exp: Date.now() + (s.expires_in - 60) * 1000, uid: s.user.id, email: s.user.email }); return get('se2:sync'); }
  function session() {
    var s = get('se2:sync'); if (!s) return Promise.resolve(null);
    if (Date.now() < s.exp) return Promise.resolve(s);
    return call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.rt } }).then(keep);
  }

  function idle() {
    var sc = document.body.getAttribute('data-s'), f = document.activeElement;
    return sc !== 'play' && sc !== 'exam' && sc !== 'smart' && sc !== 'final' && !(f && /INPUT|TEXTAREA/.test(f.tagName));
  }
  function status(t) { msg = t; var el = document.getElementById('syncmsg'); if (el) el.textContent = t; }

  function sync(again) {
    if (busy || !navigator.onLine || !idle() || !get('se2:sync')) return Promise.resolve();
    busy = true;
    return session().then(function (s) {
      return call('/rest/v1/progress?select=data,updated_at&user_id=eq.' + s.uid, {}, s.at).then(function (rows) {
        if (!idle()) return;
        if (SE.hub) SE.hub.flush();
        var row = rows[0], mine = readLocal(), base = get('se2:syncbase') || undefined;
        var out = row ? merge(base, mine, row.data) : mine;
        var changedHere = !same(out, mine), changedThere = !row || !same(out, row.data);
        var body = { data: out, updated_at: new Date().toISOString() };
        var push = !changedThere ? Promise.resolve([1]) : call(
          row ? '/rest/v1/progress?user_id=eq.' + s.uid + '&updated_at=eq.' + encodeURIComponent(row.updated_at) : '/rest/v1/progress',
          { method: row ? 'PATCH' : 'POST', headers: { Prefer: 'return=representation' }, body: body }, s.at);
        return push.then(function (done) {
          if (!done.length) { if (!again) setTimeout(function () { sync(true); }, 500); return; } /* other device saved first */
          if (changedHere && !idle()) return; /* apply on a later pass */
          if (changedHere) writeLocal(out);
          try { set('se2:syncbase', out); } catch (e) { localStorage.removeItem('se2:syncbase'); }
          status('Synced at ' + new Date().toLocaleTimeString());
          if (changedHere) location.reload();
        });
      });
    }).catch(function (e) { status('Not synced: ' + e.message); }).then(function () { busy = false; });
  }

  /* the sign-in box lives on the Backup screen */
  function panel() {
    var h = app.querySelector('h1');
    if (!h || h.textContent !== 'Backup and restore' || document.getElementById('syncbox')) return;
    var s = get('se2:sync'), box = document.createElement('div');
    box.id = 'syncbox'; box.className = 'card'; box.style.display = 'block';
    box.innerHTML = '<b>Cloud sync</b>' + (s
      ? '<p>Signed in</p><button class="btn" data-sync="now">Sync now</button> <button class="btn g" data-sync="out">Sign out</button>'
      : '<input id="syncem" type="email" placeholder="Email" autocomplete="username"><input id="syncpw" type="password" placeholder="Password" autocomplete="current-password"><button class="btn" data-sync="in">Sign in</button>') +
      '<p id="syncmsg" class="mut" role="status"></p>';
    h.insertAdjacentElement('afterend', box);
    if (s) box.querySelector('p').textContent = 'Signed in as ' + s.email;
    status(msg);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.getAttribute && e.target.getAttribute('data-sync'); if (!a) return;
    if (a === 'now') return sync();
    if (a === 'out') { localStorage.removeItem('se2:sync'); localStorage.removeItem('se2:syncbase'); return location.reload(); }
    status('Signing in…');
    call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: document.getElementById('syncem').value.trim(), password: document.getElementById('syncpw').value } })
      .then(function (r) { keep(r); document.getElementById('syncbox').remove(); panel(); sync(); })
      .catch(function (x) { status(x.message); });
  });
  new MutationObserver(panel).observe(app, { childList: true });

  document.addEventListener('visibilitychange', function () { sync(); });
  addEventListener('online', function () { sync(); });
  setInterval(function () { if (!document.hidden) sync(); }, 30000);
  sync();
  SE.sync = { now: sync, merge: merge };
})();
