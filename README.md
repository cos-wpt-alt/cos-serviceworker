<!--
SPDX-FileCopyrightText: 2026 Thomas Steiner
SPDX-License-Identifier: Apache-2.0
-->

# cos-serviceworker

Sends the
[`Cross-Origin-Storage-Allow-Origin`](https://wicg.github.io/cross-origin-storage/#allow-origin-header)
header through a service worker, for hosts that cannot set response headers,
such as GitHub Pages. A page needs this header to share a
[Cross-Origin Storage](https://github.com/WICG/cross-origin-storage) (COS) entry
with a list of origins.

**[Try the demo](https://web-ai-community.github.io/cos-serviceworker/demo/with/)**
in a browser with Cross-Origin Storage.

Based on [coi-serviceworker](https://github.com/gzuidhof/coi-serviceworker),
which does the same for COOP and COEP.

## Usage

Install it from npm, or download [`cos-serviceworker.js`](cos-serviceworker.js):

```sh
npm install cos-serviceworker
```

Serve `node_modules/cos-serviceworker/cos-serviceworker.js` from your own
origin, since a service worker must come from there, and include it with the
origins to allow:

```html
<script
  src="cos-serviceworker.js"
  data-allow-origin="https://a.example https://b.example"
></script>
```

The script registers itself as a service worker and reloads the page once, so
the document's response carries the header. Writes can then name those origins:

```js
const handle = await navigator.crossOriginStorage.getFileHandle(hash, {
  create: true,
  origins: ['https://a.example'],
});
```

To configure it from script, set a global `cos` object before the script runs:
`allowOrigin` (an array or a string), `scope`, `shouldRegister()`, `doReload()`,
and `quiet`.

## Demo

The page
[with the header](https://web-ai-community.github.io/cos-serviceworker/demo/with/)
stores a file with `origins` naming a second site, and a frame from that site
reads it. The page
[without the header](https://web-ai-community.github.io/cos-serviceworker/demo/without/)
does the same, and the read fails, because the browser drops the unauthorized
list. The second site is a mirror at
[cos-wpt-alt.github.io](https://cos-wpt-alt.github.io/cos-serviceworker/demo/with/).

## Limitations

- The first visit reloads once.
- Only this origin's own responses get the header, because it authorizes sharing
  bytes that this origin's server supplies.
- It replaces another service worker registered for the same scope.
- It relies on browsers applying headers from service worker responses, as the
  [spec](https://wicg.github.io/cross-origin-storage/#allow-origin-header) says.
  Tested in Chromium 160 with the COS prototype.

## License

Apache 2.0, see [LICENSE](LICENSE). Portions from coi-serviceworker are under
the MIT License, see [LICENSE-coi-serviceworker](LICENSE-coi-serviceworker).
