/* Versioned local saves. Legacy keys remain available for recovery. */
(() => {
  'use strict';
  const SAVE_KEY = 'penguinGlideSave';
  const VERSION = 2;
  const PREFIX = 'penguinGlide';
  const values = Object.create(null);
  let dirty = false, timer = null, readOnly = false, sourceVersion = 1;
  const validKey = key => typeof key === 'string' && key.startsWith(PREFIX) && key !== SAVE_KEY;
  function copyValues(source) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return;
    for (const [key, value] of Object.entries(source)) {
      if (validKey(key) && typeof value === 'string') values[key] = value;
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved && [1, VERSION].includes(saved.schemaVersion) && saved.values && typeof saved.values === 'object' && !Array.isArray(saved.values)) {
      copyValues(saved.values);
      sourceVersion = saved.schemaVersion;
    } else if (saved && saved.schemaVersion > VERSION) {
      // An older build must never overwrite a save from a newer build.
      copyValues(saved.values);
      readOnly = true;
    } else {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (validKey(key)) {
          const value = localStorage.getItem(key);
          if (value !== null) values[key] = value;
        }
      }
      dirty = Object.keys(values).length > 0;
    }
  } catch {
    // A malformed snapshot may still have usable legacy progress.
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (validKey(key)) values[key] = localStorage.getItem(key);
      }
      dirty = Object.keys(values).length > 0;
    } catch {}
  }
  if (!readOnly && sourceVersion < 2) {
    const recordKey = 'penguinGlideBestTopSpeed';
    if (Object.hasOwn(values, recordKey)) {
      const oldSpeed = Number(values[recordKey]);
      values[recordKey] = String(Number.isFinite(oldSpeed) ? Math.max(0, oldSpeed) / 10 : 0);
    }
    const oldGoals = [200, 300, 450, 600, 800, 1000, 1250, 1500];
    const renamedBadges = new Map(oldGoals.map(goal => ['speed' + goal, 'speed' + goal / 10]));
    for (const key of ['penguinGlideAchievements', 'penguinGlideClaimedAchievements']) {
      if (!Object.hasOwn(values, key)) continue;
      try {
        const ids = JSON.parse(values[key]);
        if (Array.isArray(ids)) values[key] = JSON.stringify([...new Set(ids.map(id => renamedBadges.get(id) || id))]);
      } catch {}
    }
    dirty = true;
  }
  function flush() {
    if (timer !== null) { clearTimeout(timer); timer = null; }
    if (!dirty || readOnly) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ schemaVersion: VERSION, values }));
      dirty = false;
    } catch {}
  }
  function schedule() {
    if (!readOnly && timer === null) timer = setTimeout(flush, 750);
  }
  window.PenguinStorage = Object.freeze({
    getItem(key) { return Object.hasOwn(values, key) ? values[key] : null; },
    setItem(key, value) {
      if (!validKey(key)) return;
      value = String(value);
      if (values[key] === value) return;
      values[key] = value; dirty = true; schedule();
    },
    removeItem(key) {
      if (!Object.hasOwn(values, key)) return;
      delete values[key]; dirty = true; schedule();
    },
    flush
  });
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  if (dirty) schedule();
})();
