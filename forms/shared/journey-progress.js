/**
 * Lingmersion onboarding journey progress (package → test → inscription).
 * Stored in localStorage keyed by selection_ref (e.g. LNG-2026-6EEA97).
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'lingmersion_journey_v1';
  var HUB_URL = 'https://lingmersion.com/forms/reinsegnement/lingmersion-package-selection.html';

  function readAll() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeAll(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function normalizeRef(ref) {
    return String(ref || '').trim().toUpperCase();
  }

  function get(ref) {
    var key = normalizeRef(ref);
    if (!key) return null;
    return readAll()[key] || null;
  }

  function upsert(ref, patch) {
    var key = normalizeRef(ref);
    if (!key) return null;
    var all = readAll();
    var prev = all[key] || {};
    all[key] = Object.assign({}, prev, patch, {
      ref: key,
      updatedAt: new Date().toISOString()
    });
    writeAll(all);
    return all[key];
  }

  function savePackageSelection(ref, data) {
    return upsert(ref, Object.assign({}, data || {}, { packageDone: true }));
  }

  function markTestDone(ref) {
    var key = normalizeRef(ref);
    if (!key) return null;
    var prev = get(key) || { ref: key, packageDone: true };
    return upsert(key, Object.assign({}, prev, { testDone: true }));
  }

  function markInscriptionDone(ref) {
    var key = normalizeRef(ref);
    if (!key) return null;
    var prev = get(key) || { ref: key, packageDone: true };
    return upsert(key, Object.assign({}, prev, { inscriptionDone: true }));
  }

  function hubUrl(ref) {
    var key = normalizeRef(ref);
    if (!key) return HUB_URL;
    return HUB_URL + '?ref=' + encodeURIComponent(key);
  }

  function readRefFromUrl() {
    try {
      var params = new URLSearchParams(global.location.search || '');
      return normalizeRef(params.get('ref') || params.get('selection_ref') || '');
    } catch (e) {
      return '';
    }
  }

  function appendJourneyParams(baseUrl, journey) {
    if (!journey || !journey.ref) return baseUrl;
    try {
      var url = new URL(baseUrl, global.location.href);
      url.searchParams.set('selection_ref', journey.ref);
      if (journey.email) url.searchParams.set('email', journey.email);
      if (journey.firstName) url.searchParams.set('firstName', journey.firstName);
      if (journey.lastName) url.searchParams.set('lastName', journey.lastName);
      url.searchParams.set('return_url', hubUrl(journey.ref));
      return url.toString();
    } catch (e) {
      return baseUrl;
    }
  }

  global.LingmersionJourney = {
    get: get,
    savePackageSelection: savePackageSelection,
    markTestDone: markTestDone,
    markInscriptionDone: markInscriptionDone,
    hubUrl: hubUrl,
    readRefFromUrl: readRefFromUrl,
    appendJourneyParams: appendJourneyParams
  };
})(typeof window !== 'undefined' ? window : this);
