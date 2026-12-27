(function () {
  if (window.__visitCounterLoaded) return;
  window.__visitCounterLoaded = true;

  var API_BASE = 'https://countapi.mileshilliard.com/api/v1';
  var BOT_RE = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit/i;

  function fetchCount(action, key) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
    var opts = { mode: 'cors', cache: 'no-store' };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(API_BASE + '/' + action + '/' + encodeURIComponent(key), opts)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (typeof data.value !== 'number') throw new Error('bad payload');
        return data.value;
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      });
  }

  function localFallback(prefix) {
    var lsPvKey = 'vc_local_pv_' + prefix;
    var pv = 1;
    try {
      pv = (parseInt(localStorage.getItem(lsPvKey) || '0', 10) || 0) + 1;
      localStorage.setItem(lsPvKey, String(pv));
    } catch (e) {}
    return { uv: pv, pv: pv };
  }

  function initContainer(el) {
    var prefix = el.getAttribute('data-visit-counter') || 'changchunhe_site';
    el.innerHTML = '访问人数 <strong class="vc-uv">…</strong> 人 &nbsp;·&nbsp; 累计访问量 <strong class="vc-pv">…</strong> 次';
    var uvEl = el.querySelector('.vc-uv');
    var pvEl = el.querySelector('.vc-pv');

    var isBot = BOT_RE.test(navigator.userAgent || '');
    var seen = false;
    try { seen = localStorage.getItem('vc_uv_' + prefix) === '1'; } catch (e) {}

    if (isBot) {
      fetchCount('get', prefix + '_uv').then(function (v) { uvEl.textContent = v; }).catch(function () {});
      fetchCount('get', prefix + '_pv').then(function (v) { pvEl.textContent = v; }).catch(function () {});
      return;
    }

    var uvPromise = fetchCount(seen ? 'get' : 'hit', prefix + '_uv').then(function (v) {
      try { localStorage.setItem('vc_uv_' + prefix, '1'); } catch (e) {}
      return v;
    });

    Promise.all([
      uvPromise,
      fetchCount('hit', prefix + '_pv')
    ]).then(function (vals) {
      uvEl.textContent = vals[0];
      pvEl.textContent = vals[1];
    }).catch(function () {
      return Promise.all([
        fetchCount('get', prefix + '_uv').catch(function () { return null; }),
        fetchCount('get', prefix + '_pv').catch(function () { return null; })
      ]).then(function (vals) {
        if (vals[0] !== null && vals[1] !== null) {
          uvEl.textContent = vals[0];
          pvEl.textContent = vals[1];
          return;
        }
        var fb = localFallback(prefix);
        uvEl.textContent = fb.uv;
        pvEl.textContent = fb.pv;
        el.title = '在线计数服务暂时不可用，当前显示本浏览器记录值';
      });
    });
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-visit-counter]');
    for (var i = 0; i < nodes.length; i++) initContainer(nodes[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
