// SPDX-FileCopyrightText: 2026 Thomas Steiner
// SPDX-License-Identifier: Apache-2.0

// The demo's two sites. Each page reads from the other, unless `?reader=`
// names a different origin.
(() => {
  const sites = [
    'https://web-ai-community.github.io',
    'https://cos-wpt-alt.github.io',
  ];
  window.readerOrigin =
    new URLSearchParams(location.search).get('reader') ??
    sites.find((site) => site !== location.origin) ??
    sites[0];
  // Read by cos-serviceworker.js: allow the reader, and keep the worker's
  // scope to the page that includes it.
  window.cos = { allowOrigin: [window.readerOrigin], scope: './' };
})();
