/* TradeCalc Open — shared UI glue for all pages. */
(function (root) {
  'use strict';

  var t = root.TCOI18n.t;
  var i18n = root.TCOI18n;
  var renderHooks = [];
  var instruments = [];

  var DATA_URL = (function () {
    var script = document.currentScript;
    var base = script && script.src ? script.src : root.location.href;
    try {
      return new URL('../../data/instruments.json', base).href;
    } catch (err) {
      return '../../data/instruments.json';
    }
  })();

  function $(sel, scope) {
    return (scope || document).querySelector(sel);
  }

  function $$(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function fmt(n, dp) {
    if (!Number.isFinite(Number(n))) return '-';
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    });
  }

  function numOf(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    var v = parseFloat(String(el.value).replace(',', '.'));
    return Number.isFinite(v) ? v : null;
  }

  function locale() {
    return i18n.getLang() === 'id' ? 'id-ID' : 'en-US';
  }

  function copyText(text, statusEl) {
    function report(ok) {
      if (statusEl) statusEl.textContent = t(ok ? 'common.copied' : 'common.copyFail');
    }
    if (root.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { report(true); }, function () { report(false); });
      return;
    }
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      report(ok);
    } catch (err) {
      report(false);
    }
  }

  function findInstrument(symbol) {
    for (var i = 0; i < instruments.length; i++) {
      if (instruments[i].symbol === symbol) return instruments[i];
    }
    return null;
  }

  function instrumentLabel(inst) {
    var name = i18n.getLang() === 'id' && inst.name_id ? inst.name_id : inst.name;
    return inst.symbol + ' · ' + name;
  }

  function loadInstruments() {
    if (typeof root.fetch !== 'function') {
      instruments = [];
      return Promise.resolve(instruments);
    }
    return root.fetch(DATA_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        instruments = Array.isArray(data) ? data : [];
        return instruments;
      })
      .catch(function () {
        instruments = [];
        return instruments;
      });
  }

  /* ---------- shell: clock, sessions, language ---------- */

  function updateClock() {
    var now = new Date();
    $$('[data-tco-clock]').forEach(function (el) {
      el.textContent = root.TCOSessions.formatLocalTime(now);
    });
    $$('[data-tco-utc]').forEach(function (el) {
      el.textContent = root.TCOSessions.formatUtcTime(now);
    });
    root.TCOSessions.getSessions(now).forEach(function (s) {
      $$('[data-session="' + s.id + '"]').forEach(function (el) {
        el.classList.toggle('is-open', s.open);
        var status = t(s.open ? 'session.open' : 'session.closed');
        var statusEl = $('[data-session-status]', el);
        if (statusEl) statusEl.textContent = status;
        el.setAttribute('aria-label', t('session.' + s.id) + ': ' + status);
      });
    });
    var overlapEl = $('[data-overlap]');
    if (overlapEl) overlapEl.classList.toggle('is-active', root.TCOSessions.isOverlap(now));
    root.TCOSessions.getKillzones(now).forEach(function (k) {
      $$('[data-killzone="' + k.id + '"]').forEach(function (el) {
        el.classList.toggle('is-active', k.active);
        var statusEl = $('[data-killzone-status]', el);
        if (statusEl) statusEl.textContent = t(k.active ? 'session.active' : 'session.idle');
      });
    });
  }

  function initShell() {
    var params = root.TCOState.queryParams();
    var state = root.TCOState.getState();
    var lang = params.lang === 'id' || params.lang === 'en' ? params.lang : state.lang;
    var langBtn = $('#lang-toggle');
    i18n.setLang(lang);

    function syncLangButton() {
      if (!langBtn) return;
      var current = i18n.getLang();
      langBtn.textContent = current === 'en' ? 'ID' : 'EN';
      langBtn.setAttribute('aria-label', current === 'en' ? 'Ganti bahasa ke Indonesia' : 'Switch language to English');
    }
    syncLangButton();

    if (langBtn) {
      langBtn.addEventListener('click', function () {
        var next = i18n.getLang() === 'en' ? 'id' : 'en';
        root.TCOState.setLang(next);
        i18n.setLang(next);
      });
    }

    i18n.onChange(function () {
      syncLangButton();
      updateClock();
      renderHooks.forEach(function (fn) { fn(); });
    });

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ---------- position size page ---------- */

  function initPosition() {
    var form = $('#position-form');
    if (!form) return;
    var select = $('#instrument');
    var statusEl = $('#position-status');
    var copyStatus = $('#position-copy-status');
    var shareStatus = $('#position-share-status');
    var prefs = root.TCOState.getPreferences();
    var params = root.TCOState.queryParams();
    var setup = root.TCOState.setupFromUrl();
    var lastResult = null;
    var currencySelect = $('#currency');
    var rateField = $('#rate-field');
    var currency = params.cur === 'IDR' || params.cur === 'USD' ? params.cur : (prefs.currency === 'IDR' ? 'IDR' : 'USD');
    var rate = params.rate != null && Number(params.rate) > 0 ? Number(params.rate) : (prefs.usdIdrRate || 16000);

    if (currencySelect) currencySelect.value = currency;
    $('#usd-idr').value = rate;
    if (rateField) rateField.hidden = currency !== 'IDR';

    $('#balance').value = setup.balance != null ? setup.balance : (prefs.balance || 10000);
    $('#risk-pct').value = setup.riskPercent != null ? setup.riskPercent : (prefs.riskPercent || 1);
    var sl = setup.stopLossPips != null ? setup.stopLossPips : prefs.stopLossPips;
    $('#sl-pips').value = sl != null ? sl : 25;

    function currentCurrency() {
      return currencySelect && currencySelect.value === 'IDR' ? 'IDR' : 'USD';
    }

    function currentRate() {
      var r = numOf('usd-idr');
      return r != null && r > 0 ? r : 16000;
    }

    function money(value) {
      if (value == null) return '-';
      return currentCurrency() === 'IDR' ? 'Rp ' + fmt(value, 2) : '$' + fmt(value, 2);
    }

    function renderInstruments(keep) {
      if (!select) return;
      var selected = keep || select.value;
      select.innerHTML = '';
      var order = ['metals', 'forex', 'indices', 'crypto', 'energy'];
      var groups = {};
      instruments.forEach(function (inst) {
        if (!groups[inst.category]) groups[inst.category] = [];
        groups[inst.category].push(inst);
      });
      order.forEach(function (cat) {
        if (!groups[cat] || !groups[cat].length) return;
        var og = document.createElement('optgroup');
        og.label = t('category.' + cat);
        groups[cat].forEach(function (inst) {
          var opt = document.createElement('option');
          opt.value = inst.symbol;
          opt.textContent = instrumentLabel(inst);
          og.appendChild(opt);
        });
        select.appendChild(og);
      });
      if (findInstrument(selected)) select.value = selected;
      else if (findInstrument(setup.symbol)) select.value = setup.symbol;
      else if (findInstrument(prefs.symbol)) select.value = prefs.symbol;
      else if (instruments.length) select.value = instruments[0].symbol;
    }

    function applyPipFromInstrument() {
      var inst = findInstrument(select.value);
      if (inst) $('#pip-value').value = inst.pipValuePerLot;
    }

    function savePrefs() {
      var bal = numOf('balance');
      var risk = numOf('risk-pct');
      var slp = numOf('sl-pips');
      var pv = numOf('pip-value');
      if (bal != null && bal > 0) root.TCOState.setPreference('balance', bal);
      if (risk != null && risk > 0 && risk <= 100) root.TCOState.setPreference('riskPercent', risk);
      if (slp != null && slp > 0) root.TCOState.setPreference('stopLossPips', slp);
      if (pv != null && pv > 0) root.TCOState.setPreference('pipValue', pv);
      if (select && select.value) root.TCOState.setPreference('symbol', select.value);
      root.TCOState.setPreference('currency', currentCurrency());
      root.TCOState.setPreference('usdIdrRate', currentRate());
    }

    function update() {
      var cur = currentCurrency();
      var pipUsd = numOf('pip-value');
      var pip = pipUsd == null ? null : (cur === 'IDR' ? pipUsd * currentRate() : pipUsd);
      var res = root.TCOMath.positionSize(numOf('balance'), numOf('risk-pct'), numOf('sl-pips'), pip);
      lastResult = res;
      if (!res) {
        ['out-lots', 'out-mini', 'out-micro', 'out-risk', 'out-pip'].forEach(function (id) { setText(id, '-'); });
        if (statusEl) statusEl.textContent = t('common.invalid');
        return null;
      }
      if (statusEl) statusEl.textContent = '';
      setText('out-lots', fmt(res.standardLots, 2));
      setText('out-mini', fmt(res.miniLots, 2));
      setText('out-micro', fmt(res.microLots, 1));
      setText('out-risk', money(res.riskAmount));
      setText('out-pip', money(res.pipValue));
      return res;
    }

    function renderHistory() {
      var list = $('#history-list');
      if (!list) return;
      var items = root.TCOState.getHistory().slice().reverse();
      var empty = $('#history-empty');
      if (empty) empty.hidden = items.length > 0;
      list.innerHTML = '';
      items.forEach(function (item) {
        var li = document.createElement('li');
        var main = document.createElement('span');
        main.className = 'history-main';
        main.textContent = (item.symbol || '') + ' · ' + fmt(Number(item.standardLots), 2) + ' ' + t('position.historyLots');
        var time = document.createElement('span');
        time.className = 'history-time';
        var d = new Date(item.timestamp);
        time.textContent = isNaN(d.getTime()) ? '' : d.toLocaleString(locale(), {
          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        });
        li.appendChild(main);
        li.appendChild(time);
        list.appendChild(li);
      });
    }

    function updateDrawdown() {
      var loss = numOf('dd-loss');
      var gain = root.TCOMath.drawdownRecovery(loss);
      setText('dd-gain', gain == null ? '-' : fmt(gain, 1) + '%');
    }

    function summaryText(res) {
      var inst = findInstrument(select.value);
      return [
        t('brand.name') + ' · ' + t('position.h1'),
        t('summary.symbol') + ': ' + (inst ? inst.symbol : select.value),
        t('summary.balance') + ': ' + money(numOf('balance')),
        t('summary.risk') + ': ' + fmt(numOf('risk-pct'), 2) + '%',
        t('summary.stopLoss') + ': ' + fmt(numOf('sl-pips'), 1),
        t('summary.pipValue') + ': ' + money(res.pipValue),
        t('summary.lots') + ': ' + fmt(res.standardLots, 2),
        t('summary.riskAmount') + ': ' + money(res.riskAmount)
      ].join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var res = update();
      savePrefs();
      if (res) {
        root.TCOState.addHistory({
          timestamp: new Date().toISOString(),
          symbol: select.value,
          standardLots: res.standardLots,
          riskAmount: res.riskAmount,
          currency: currentCurrency()
        });
        renderHistory();
      }
    });

    ['balance', 'risk-pct', 'sl-pips', 'pip-value', 'usd-idr'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { update(); savePrefs(); });
    });

    if (select) {
      select.addEventListener('change', function () {
        applyPipFromInstrument();
        update();
        savePrefs();
      });
    }

    if (currencySelect) {
      currencySelect.addEventListener('change', function () {
        var next = currentCurrency();
        if (currency !== next) {
          var balEl = $('#balance');
          var bal = numOf('balance');
          if (bal != null && bal > 0) {
            balEl.value = next === 'IDR' ? Math.round(bal * currentRate()) : Math.round(bal / currentRate() * 100) / 100;
          }
          currency = next;
        }
        if (rateField) rateField.hidden = currentCurrency() !== 'IDR';
        update();
        savePrefs();
      });
    }

    $$('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-preset');
        var el = document.getElementById(id);
        if (!el) return;
        var v = btn.getAttribute('data-value');
        if (id === 'balance' && currentCurrency() === 'IDR') v = Math.round(Number(v) * currentRate());
        el.value = v;
        update();
        savePrefs();
      });
    });

    var resetBtn = $('#position-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        $('#balance').value = 10000;
        $('#risk-pct').value = 1;
        $('#sl-pips').value = 25;
        if (currencySelect) currencySelect.value = 'USD';
        $('#usd-idr').value = 16000;
        currency = 'USD';
        if (rateField) rateField.hidden = true;
        applyPipFromInstrument();
        update();
        savePrefs();
      });
    }

    var copyBtn = $('#position-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var res = lastResult || update();
        if (res) copyText(summaryText(res), copyStatus);
      });
    }

    var shareBtn = $('#position-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = root.TCOState.buildShareUrl({
          sym: select.value,
          bal: numOf('balance'),
          risk: numOf('risk-pct'),
          sl: numOf('sl-pips'),
          pip: numOf('pip-value'),
          cur: currentCurrency(),
          rate: currentCurrency() === 'IDR' ? currentRate() : null,
          lang: i18n.getLang()
        });
        copyText(url, shareStatus);
      });
    }

    var ddInput = $('#dd-loss');
    if (ddInput) ddInput.addEventListener('input', updateDrawdown);

    renderHooks.push(function () {
      renderInstruments(select.value);
      update();
      renderHistory();
      updateDrawdown();
    });

    loadInstruments().then(function () {
      renderInstruments();
      var pipParam = params.pip != null ? Number(params.pip) : null;
      if (pipParam != null && Number.isFinite(pipParam) && pipParam > 0) {
        $('#pip-value').value = pipParam;
      } else if (prefs.pipValue != null && !params.sym) {
        $('#pip-value').value = prefs.pipValue;
      } else {
        applyPipFromInstrument();
      }
      if (!instruments.length && statusEl) statusEl.textContent = t('position.loadError');
      update();
      renderHistory();
      updateDrawdown();
    });
  }

  /* ---------- liquidation page ---------- */

  function initLiquidation() {
    var form = $('#liquidation-form');
    if (!form) return;
    var params = root.TCOState.queryParams();
    var dir = params.dir === 'short' ? 'short' : 'long';
    var statusEl = $('#liq-status');
    var copyStatus = $('#liq-copy-status');
    var shareStatus = $('#liq-share-status');
    var dirBtns = $$('[data-dir]');
    var pairSelect = $('#liq-instrument');
    var pairParam = params.sym ? params.sym.toUpperCase() : null;
    var last = null;

    if (params.entry) $('#liq-entry').value = params.entry;
    if (params.margin) $('#liq-margin').value = params.margin;
    if (params.lev) $('#liq-leverage').value = params.lev;
    if (params.mmr != null && params.mmr !== '') $('#liq-mmr').value = params.mmr;
    if (params.target) $('#liq-target').value = params.target;

    function renderPairs() {
      if (!pairSelect) return;
      var cryptos = instruments.filter(function (inst) { return inst.category === 'crypto'; });
      var selected = pairSelect.value || pairParam;
      pairSelect.innerHTML = '';
      cryptos.forEach(function (inst) {
        var opt = document.createElement('option');
        opt.value = inst.symbol;
        opt.textContent = instrumentLabel(inst);
        pairSelect.appendChild(opt);
      });
      var hasSelected = cryptos.some(function (inst) { return inst.symbol === selected; });
      if (hasSelected) pairSelect.value = selected;
      else if (cryptos.length) pairSelect.value = cryptos[0].symbol;
    }

    function priceDp(p) {
      return p >= 100 ? 2 : (p >= 1 ? 4 : 6);
    }

    function update() {
      var entry = numOf('liq-entry');
      var margin = numOf('liq-margin');
      var lev = numOf('liq-leverage');
      var mmrRaw = numOf('liq-mmr');
      var target = numOf('liq-target');
      var liq = root.TCOMath.liquidationPrice(dir, entry, lev, mmrRaw);
      var pos = root.TCOMath.cryptoPosition(dir, entry, margin, lev);
      if (liq == null || pos == null) {
        last = null;
        ['liq-price', 'liq-notional', 'liq-qty', 'liq-distance', 'liq-roe'].forEach(function (id) { setText(id, '-'); });
        if (statusEl) statusEl.textContent = t('common.invalid');
        return null;
      }
      setText('liq-price', fmt(liq, priceDp(entry)));
      setText('liq-notional', fmt(pos.notional, 2));
      setText('liq-qty', fmt(pos.quantity, pos.quantity < 1 ? 6 : 4));
      setText('liq-distance', fmt(Math.abs(entry - liq) / entry * 100, 2) + '%');
      var roe = target != null ? root.TCOMath.roePercent(dir, entry, target, lev) : null;
      setText('liq-roe', roe == null ? '-' : (roe > 0 ? '+' : '') + fmt(roe, 2) + '%');
      if (statusEl) statusEl.textContent = target == null ? t('liquidation.roeEmpty') : '';
      last = { liq: liq, pos: pos, roe: roe, entry: entry, margin: margin, lev: lev, mmrRaw: mmrRaw, target: target };
      return last;
    }

    function setDir(next) {
      dir = next === 'short' ? 'short' : 'long';
      dirBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-dir') === dir;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      update();
    }

    dirBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { setDir(btn.getAttribute('data-dir')); });
    });

    $$('[data-lev-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $('#liq-leverage').value = btn.getAttribute('data-lev-preset');
        update();
      });
    });

    ['liq-entry', 'liq-margin', 'liq-leverage', 'liq-mmr', 'liq-target'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', update);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      update();
    });

    var resetBtn = $('#liq-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (pairSelect) {
          pairParam = null;
          pairSelect.value = '';
          renderPairs();
        }
        var first = pairSelect ? findInstrument(pairSelect.value) : null;
        $('#liq-entry').value = first && first.samplePrice != null ? first.samplePrice : 60000;
        $('#liq-margin').value = 1000;
        $('#liq-leverage').value = 10;
        $('#liq-mmr').value = 0.5;
        $('#liq-target').value = '';
        setDir('long');
      });
    }

    var copyBtn = $('#liq-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var r = last || update();
        if (!r) return;
        var lines = [
          t('brand.name') + ' · ' + t('liquidation.h1'),
          t('summary.direction') + ': ' + t(dir === 'long' ? 'common.long' : 'common.short'),
          t('summary.entry') + ': ' + fmt(r.entry, priceDp(r.entry)),
          t('summary.margin') + ': ' + fmt(r.margin, 2),
          t('summary.leverage') + ': ' + fmt(r.lev, 0) + 'x',
          t('summary.liqPrice') + ': ' + fmt(r.liq, priceDp(r.entry)),
          t('summary.notional') + ': ' + fmt(r.pos.notional, 2)
        ];
        if (r.roe != null) {
          lines.push(t('summary.target') + ': ' + fmt(r.target, priceDp(r.entry)));
          lines.push('ROE: ' + (r.roe > 0 ? '+' : '') + fmt(r.roe, 2) + '%');
        }
        copyText(lines.join('\n'), copyStatus);
      });
    }

    var shareBtn = $('#liq-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = root.TCOState.buildShareUrl({
          dir: dir,
          entry: numOf('liq-entry'),
          margin: numOf('liq-margin'),
          lev: numOf('liq-leverage'),
          mmr: numOf('liq-mmr'),
          target: numOf('liq-target'),
          sym: pairSelect ? pairSelect.value : null,
          lang: i18n.getLang()
        });
        copyText(url, shareStatus);
      });
    }

    if (pairSelect) {
      pairSelect.addEventListener('change', function () {
        var inst = findInstrument(pairSelect.value);
        if (inst && inst.samplePrice != null) $('#liq-entry').value = inst.samplePrice;
        update();
      });
    }

    renderHooks.push(function () {
      renderPairs();
      update();
    });
    setDir(dir);

    loadInstruments().then(function () {
      renderPairs();
      if (!params.entry && pairSelect) {
        var inst = findInstrument(pairSelect.value);
        if (inst && inst.samplePrice != null) $('#liq-entry').value = inst.samplePrice;
      }
      update();
      if (!instruments.length && statusEl) statusEl.textContent = t('position.loadError');
    });
  }

  /* ---------- risk-to-reward page ---------- */

  function initRR() {
    var form = $('#rr-form');
    if (!form) return;
    var params = root.TCOState.queryParams();
    var dir = params.dir === 'short' ? 'short' : 'long';
    var statusEl = $('#rr-status');
    var copyStatus = $('#rr-copy-status');
    var shareStatus = $('#rr-share-status');
    var dirBtns = $$('[data-dir]');
    var last = null;

    if (params.entry) $('#rr-entry').value = params.entry;
    if (params.sl) $('#rr-sl').value = params.sl;
    if (params.tp) $('#rr-tp').value = params.tp;
    if (params.wr != null && params.wr !== '') $('#rr-winrate').value = params.wr;
    if (params.rp) $('#rr-riskpct').value = params.rp;

    function update() {
      var entry = numOf('rr-entry');
      var sl = numOf('rr-sl');
      var tp = numOf('rr-tp');
      var wr = numOf('rr-winrate');
      var rp = numOf('rr-riskpct');
      var res = root.TCOMath.riskReward(entry, sl, tp, dir);
      if (!res) {
        last = null;
        ['rr-ratio', 'rr-breakeven', 'rr-projection'].forEach(function (id) { setText(id, '-'); });
        if (statusEl) {
          statusEl.textContent = (entry != null && sl != null && tp != null) ? t('rr.invalidOrder') : t('common.invalid');
        }
        return null;
      }
      setText('rr-ratio', '1 : ' + fmt(res.rewardRatio, 2));
      setText('rr-breakeven', fmt(res.breakEvenWinRate, 2) + '%');
      var proj = null;
      if (wr != null && rp != null) {
        proj = root.TCOMath.projectBalance(10000, wr, res.rewardRatio, rp, 50);
      }
      setText('rr-projection', proj ? fmt(proj.endingBalance, 2) : '-');
      if (statusEl) {
        statusEl.textContent = (wr == null || rp == null || !proj) ? t('common.invalid') : '';
      }
      last = { res: res, proj: proj, entry: entry, sl: sl, tp: tp, wr: wr, rp: rp };
      return last;
    }

    function setDir(next) {
      dir = next === 'short' ? 'short' : 'long';
      dirBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-dir') === dir;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      update();
    }

    dirBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { setDir(btn.getAttribute('data-dir')); });
    });

    ['rr-entry', 'rr-sl', 'rr-tp', 'rr-winrate', 'rr-riskpct'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', update);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      update();
    });

    var resetBtn = $('#rr-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        $('#rr-entry').value = 100;
        $('#rr-sl').value = 98;
        $('#rr-tp').value = 105;
        $('#rr-winrate').value = 40;
        $('#rr-riskpct').value = 1;
        setDir('long');
      });
    }

    var copyBtn = $('#rr-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var r = last || update();
        if (!r) return;
        var lines = [
          t('brand.name') + ' · ' + t('rr.h1'),
          t('summary.direction') + ': ' + t(dir === 'long' ? 'common.long' : 'common.short'),
          t('summary.entry') + ': ' + r.entry,
          t('summary.stopLoss') + ': ' + r.sl,
          t('summary.target') + ': ' + r.tp,
          t('summary.winRate') + ': ' + r.wr + '%',
          t('summary.risk') + ': ' + r.rp + '%',
          t('summary.ratio') + ': 1 : ' + fmt(r.res.rewardRatio, 2),
          t('summary.breakeven') + ': ' + fmt(r.res.breakEvenWinRate, 2) + '%'
        ];
        if (r.proj) lines.push(t('summary.projection') + ': ' + fmt(r.proj.endingBalance, 2));
        copyText(lines.join('\n'), copyStatus);
      });
    }

    var shareBtn = $('#rr-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = root.TCOState.buildShareUrl({
          dir: dir,
          entry: numOf('rr-entry'),
          sl: numOf('rr-sl'),
          tp: numOf('rr-tp'),
          wr: numOf('rr-winrate'),
          rp: numOf('rr-riskpct'),
          lang: i18n.getLang()
        });
        copyText(url, shareStatus);
      });
    }

    renderHooks.push(update);
    setDir(dir);
  }

  function init() {
    initShell();
    var page = document.body ? document.body.getAttribute('data-page') : '';
    if (page === 'position') initPosition();
    else if (page === 'liquidation') initLiquidation();
    else if (page === 'rr') initRR();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
