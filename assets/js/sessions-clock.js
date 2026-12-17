/* TradeCalc Open — market session & ICT killzone engine (approximate UTC schedules). */
(function (root) {
  'use strict';

  var SESSIONS = [
    { id: 'sydney', start: 21 * 60, end: 6 * 60 },
    { id: 'tokyo', start: 0, end: 9 * 60 },
    { id: 'london', start: 7 * 60, end: 16 * 60 },
    { id: 'newyork', start: 12 * 60, end: 21 * 60 }
  ];

  var OVERLAP = { start: 12 * 60, end: 16 * 60 };

  var KILLZONES = [
    { id: 'asia', start: 0, end: 3 * 60 },
    { id: 'londonOpen', start: 7 * 60, end: 10 * 60 },
    { id: 'nyOpen', start: 12 * 60, end: 15 * 60 },
    { id: 'londonClose', start: 15 * 60, end: 17 * 60 }
  ];

  function utcMinutes(date) {
    return date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  }

  function inRange(minutes, start, end) {
    if (start < end) return minutes >= start && minutes < end;
    return minutes >= start || minutes < end;
  }

  function isWeekendClosed(date) {
    var day = date.getUTCDay();
    var minutes = utcMinutes(date);
    if (day === 6) return true;
    if (day === 0 && minutes < 21 * 60) return true;
    return false;
  }

  function getSessions(date) {
    var closed = isWeekendClosed(date);
    var minutes = utcMinutes(date);
    return SESSIONS.map(function (s) {
      return { id: s.id, open: !closed && inRange(minutes, s.start, s.end) };
    });
  }

  function isOverlap(date) {
    return !isWeekendClosed(date) && inRange(utcMinutes(date), OVERLAP.start, OVERLAP.end);
  }

  function getKillzones(date) {
    var closed = isWeekendClosed(date);
    var minutes = utcMinutes(date);
    return KILLZONES.map(function (k) {
      return { id: k.id, active: !closed && inRange(minutes, k.start, k.end) };
    });
  }

  function formatLocalTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  }

  function formatUtcTime(date) {
    return date.toISOString().slice(11, 19) + ' UTC';
  }

  var api = {
    getSessions: getSessions,
    isOverlap: isOverlap,
    getKillzones: getKillzones,
    isWeekendClosed: isWeekendClosed,
    formatLocalTime: formatLocalTime,
    formatUtcTime: formatUtcTime
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.TCOSessions = api;
})(typeof window !== 'undefined' ? window : globalThis);
