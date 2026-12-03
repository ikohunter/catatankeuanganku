/* ==========================================================================
   FinGrow GitHub Sync – Auto-Save & Sync via GitHub Repository Contents API
   ========================================================================== */

(function (global) {
  'use strict';

  const CONFIG_KEY = 'fingrow_github_config_v1';

  let syncStatus = 'idle'; // idle | syncing | synced | error
  let lastError = '';
  let pushTimer = null;
  let listeners = [];

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) {
        return { token: '', owner: '', repo: '', branch: 'main', path: 'data.json', lastSyncAt: '' };
      }
      const parsed = JSON.parse(raw);
      return {
        token: parsed.token || '',
        owner: parsed.owner || '',
        repo: parsed.repo || '',
        branch: parsed.branch || 'main',
        path: parsed.path || 'data.json',
        lastSyncAt: parsed.lastSyncAt || ''
      };
    } catch (e) {
      return { token: '', owner: '', repo: '', branch: 'main', path: 'data.json', lastSyncAt: '' };
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  }

  function clearConfig() {
    localStorage.removeItem(CONFIG_KEY);
    syncStatus = 'idle';
    lastError = '';
    notify();
  }

  function isConfigured() {
    const cfg = loadConfig();
    return Boolean(cfg.token && cfg.owner && cfg.repo);
  }

  function onStatusChange(fn) {
    listeners.push(fn);
  }

  function notify() {
    const state = getStatusInfo();
    listeners.forEach(fn => {
      try { fn(state); } catch (e) { /* ignore */ }
    });
  }

  function getStatusInfo() {
    const cfg = loadConfig();
    return {
      configured: Boolean(cfg.token && cfg.owner && cfg.repo),
      status: syncStatus,
      lastError,
      lastSyncAt: cfg.lastSyncAt,
      config: cfg
    };
  }

  // UTF-8 safe Base64 encode/decode
  function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromBase64(b64) {
    const clean = b64.replace(/\s/g, '');
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  async function apiRequest(url, options) {
    const cfg = loadConfig();
    const res = await fetch(url, {
      ...options,
      cache: 'no-store',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
        ...(options && options.headers ? options.headers : {})
      }
    });
    return res;
  }

  async function getRemoteFile(cfg) {
    const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path}?ref=${encodeURIComponent(cfg.branch || 'main')}`;
    const res = await apiRequest(url, { method: 'GET' });
    if (res.status === 404) return { exists: false, sha: null, content: null };
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `GitHub API error (${res.status})`);
    }
    const data = await res.json();
    return {
      exists: true,
      sha: data.sha,
      content: data.content ? fromBase64(data.content) : null
    };
  }

  async function pushNow() {
    if (!isConfigured()) return false;
    const cfg = loadConfig();
    syncStatus = 'syncing';
    lastError = '';
    notify();

    try {
      const remote = await getRemoteFile(cfg);
      const stateJson = JSON.stringify(global.FinGrowStore.getState(), null, 2);
      const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path}`;

      const body = {
        message: `Sync FinGrow data (${new Date().toISOString()})`,
        content: toBase64(stateJson),
        branch: cfg.branch || 'main'
      };
      if (remote.exists && remote.sha) {
        body.sha = remote.sha;
      }

      const res = await apiRequest(url, {
        method: 'PUT',
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Gagal menyimpan (${res.status})`);
      }

      cfg.lastSyncAt = new Date().toISOString();
      saveConfig(cfg);
      syncStatus = 'synced';
      notify();
      return true;
    } catch (err) {
      syncStatus = 'error';
      lastError = err.message || 'Gagal sinkronisasi ke GitHub';
      notify();
      throw err;
    }
  }

  async function pullNow() {
    if (!isConfigured()) return { updated: false };
    const cfg = loadConfig();
    syncStatus = 'syncing';
    lastError = '';
    notify();

    try {
      const remote = await getRemoteFile(cfg);
      if (!remote.exists) {
        // File belum ada di repo, buat file baru dari data lokal
        await pushNow();
        return { updated: false, created: true };
      }

      if (remote.content) {
        const parsed = JSON.parse(remote.content);
        if (parsed && Array.isArray(parsed.transactions)) {
          global.FinGrowStore.importJSON(remote.content, true);
        }
      }

      cfg.lastSyncAt = new Date().toISOString();
      saveConfig(cfg);
      syncStatus = 'synced';
      notify();
      return { updated: true };
    } catch (err) {
      syncStatus = 'error';
      lastError = err.message || 'Gagal mengambil data dari GitHub';
      notify();
      throw err;
    }
  }

  function schedulePush() {
    if (!isConfigured()) return;
    if (pushTimer) clearTimeout(pushTimer);
    syncStatus = 'syncing';
    notify();
    pushTimer = setTimeout(() => {
      pushNow().catch(() => { /* handled in status */ });
    }, 800);
  }

  async function connectAndSync(newCfg) {
    const clean = {
      token: (newCfg.token || '').trim(),
      owner: (newCfg.owner || '').trim(),
      repo: (newCfg.repo || '').trim(),
      branch: (newCfg.branch || 'main').trim() || 'main',
      path: (newCfg.path || 'data.json').trim() || 'data.json',
      lastSyncAt: ''
    };
    if (!clean.token || !clean.owner || !clean.repo) {
      throw new Error('Token, Pemilik (username), dan Nama repo wajib diisi.');
    }
    saveConfig(clean);
    return pullNow();
  }

  function exportConnectLink() {
    const cfg = loadConfig();
    if (!cfg.token || !cfg.owner || !cfg.repo) return '';
    const payload = {
      token: cfg.token,
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch || 'main',
      path: cfg.path || 'data.json'
    };
    const encoded = toBase64(JSON.stringify(payload));
    const base = window.location.href.split('#')[0];
    return `${base}#gh=${encoded}`;
  }

  function tryImportFromHash() {
    try {
      const hash = window.location.hash || '';
      if (!hash.startsWith('#gh=')) return false;
      const encoded = hash.slice(4);
      const parsed = JSON.parse(fromBase64(encoded));
      if (!parsed || !parsed.token || !parsed.owner || !parsed.repo) return false;
      saveConfig({
        token: parsed.token,
        owner: parsed.owner,
        repo: parsed.repo,
        branch: parsed.branch || 'main',
        path: parsed.path || 'data.json',
        lastSyncAt: ''
      });
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  global.FinGrowGitHub = {
    loadConfig,
    saveConfig,
    clearConfig,
    isConfigured,
    getStatusInfo,
    onStatusChange,
    connectAndSync,
    pullNow,
    pushNow,
    schedulePush,
    exportConnectLink,
    tryImportFromHash
  };
})(window);
