/* TradeCalc Open — browser-only state: localStorage + URL query overrides. */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'tco_v1_state';
  var MAX_HISTORY = 5;

  function defaults() {
    return {
      lang: 'en',
      preferences: {
        currency: 'USD',
        usdIdrRate: 16000,
        balance: 10000,
        riskPercent: 1.0
      },
      history: []
    };
  }

  function sanitize(raw) {
    var base = defaults();
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.lang === 'string') base.lang = raw.lang === 'id' ? 'id' : 'en';
    if (raw.preferences && typeof raw.preferences === 'object') {
      var p = raw.preferences;
      if (p.currency === 'USD' || p.currency === 'IDR') base.preferences.currency = p.currency;
      if (typeof p.usdIdrRate === 'number' && Number.isFinite(p.usdIdrRate) && p.usdIdrRate > 0) base.preferences.usdIdrRate = p.usdIdrRate;
      if (typeof p.balance === 'number' && Number.isFinite(p.balance) && p.balance > 0) base.preferences.balance = p.balance;
      if (typeof p.riskPercent === 'number' && Number.isFinite(p.riskPercent) && p.riskPercent > 0 && p.riskPercent <= 100) {
        base.preferences.riskPercent = p.riskPercent;
      }
      if (typeof p.symbol === 'string' && /^[A-Z0-9]{3,12}$/.test(p.symbol)) base.preferences.symbol = p.symbol;
      if (typeof p.stopLossPips === 'number' && Number.isFinite(p.stopLossPips) && p.stopLossPips > 0) base.preferences.stopLossPips = p.stopLossPips;
      if (typeof p.pipValue === 'number' && Number.isFinite(p.pipValue) && p.pipValue > 0) base.preferences.pipValue = p.pipValue;
    }
    if (Array.isArray(raw.history)) {
      base.history = raw.history.filter(function (item) {
        return item && typeof item === 'object';
      }).slice(-MAX_HISTORY);
    }
    return base;
  }

  function load() {
    try {
      var text = root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : null;
      return sanitize(text ? JSON.parse(text) : null);
    } catch (err) {
      return defaults();
    }
  }

  function save(state) {
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* storage may be unavailable (private mode, quota) — keep in-memory */
    }
    return state;
  }

  function getState() {
    return load();
  }

  function update(mutator) {
    var state = load();
    mutator(state);
    if (state.history.length > MAX_HISTORY) {
      state.history = state.history.slice(state.history.length - MAX_HISTORY);
    }
    return save(state);
  }

  function setLang(lang) {
    return update(function (s) { s.lang = lang === 'id' ? 'id' : 'en'; });
  }

  function getLang() {
    return load().lang;
  }

  function setPreference(key, value) {
    return update(function (s) { s.preferences[key] = value; });
  }

  function getPreferences() {
    var state = load();
    var params = queryParams();
    var prefs = state.preferences;
    if (params.bal != null && isPositiveNumber(params.bal)) prefs.balance = Number(params.bal);
    if (params.risk != null && isPositiveNumber(params.risk) && Number(params.risk) <= 100) prefs.riskPercent = Number(params.risk);
    return prefs;
  }

  function addHistory(entry) {
    return update(function (s) {
      s.history.push(entry);
      if (s.history.length > MAX_HISTORY) s.history = s.history.slice(s.history.length - MAX_HISTORY);
    });
  }

  function getHistory() {
    return load().history.slice();
  }

  function queryParams() {
    var out = {};
    if (typeof root.location === 'undefined' || !root.location.search) return out;
    var sp = new root.URLSearchParams(root.location.search);
    sp.forEach(function (value, key) { out[key] = value; });
    return out;
  }

  function isPositiveNumber(v) {
    var n = Number(v);
    return Number.isFinite(n) && n > 0;
  }

  function setupFromUrl() {
    var p = queryParams();
    var setup = {};
    if (p.sym) setup.symbol = p.sym.toUpperCase();
    if (p.bal != null && isPositiveNumber(p.bal)) setup.balance = Number(p.bal);
    if (p.risk != null && isPositiveNumber(p.risk) && Number(p.risk) <= 100) setup.riskPercent = Number(p.risk);
    if (p.sl != null && isPositiveNumber(p.sl)) setup.stopLossPips = Number(p.sl);
    return setup;
  }

  function buildShareUrl(entries) {
    var base = root.location.origin + root.location.pathname;
    var sp = new root.URLSearchParams();
    Object.keys(entries).forEach(function (key) {
      if (entries[key] != null && entries[key] !== '') sp.set(key, String(entries[key]));
    });
    return base + '?' + sp.toString();
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    MAX_HISTORY: MAX_HISTORY,
    defaults: defaults,
    load: load,
    save: save,
    getState: getState,
    update: update,
    setLang: setLang,
    getLang: getLang,
    setPreference: setPreference,
    getPreferences: getPreferences,
    addHistory: addHistory,
    getHistory: getHistory,
    queryParams: queryParams,
    setupFromUrl: setupFromUrl,
    buildShareUrl: buildShareUrl
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.TCOState = api;
})(typeof window !== 'undefined' ? window : globalThis);
