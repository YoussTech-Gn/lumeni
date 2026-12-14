# Context pack: Low-end Android and unstable networks

Load whenever the target includes Android devices or a regional market pack such as [west-africa-senegal.md](west-africa-senegal.md) is loaded. This file covers device and network constraints; for Senegal-specific market figures, language reach and mobile-money trust, see [west-africa-senegal.md](west-africa-senegal.md) instead of repeating it here. Statements marked *Judgment* are Lumeni defaults, not external standards.

## 1. Network and device baseline

- **Entry-level Android RAM:** Android (Go edition) targets low-RAM smartphones with minimum RAM of 512 MB (Android 8.1–10), 1 GB (Android 11–12) and 2 GB (Android 13, API 33) [P36].
- **Disabled OS features on Go edition:** Picture-in-picture, split-screen, system alert window (draw over other apps), live wallpapers, multi-display, launcher deep shortcuts and VR mode are disabled by default on Android (Go edition) [P36]. Do not require them for core flows.
- **3G prevalence:** While roughly 80% of mobile internet subscribers globally connect over 4G or 5G, GSMA reports that 3G still accounts for over one-third of mobile internet subscribers in Latin America & the Caribbean and MENA, and nearly two-thirds in Sub-Saharan Africa [C07].
- **Core Web Vitals targets (web):** At p75, aim for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 [P15], backed by explicit transfer-size and timing budgets [P16].

## 2. What to build and check

### Memory and CPU limits
- **Trim caches under memory pressure:** On native Android, implement `onTrimMemory()` and inspect `ActivityManager.getMyMemoryState()` to release non-essential caches and avoid low-memory crashes or ANRs [P37].
  Check: manual:profile peak memory on a 1–2 GB RAM Android device or emulator and verify caches release on backgrounding
- **Avoid concurrent memory-heavy jobs:** Separate CPU-intensive and memory-heavy tasks into controlled queues rather than running them in parallel [P37].
  Check: manual:inspect startup and sync flows for parallel heavy parsing, decoding or background jobs
- **Keep animations off the layout thread:** Animate `transform` and `opacity` only and respect reduced motion (`LUM-MOTION-01`); avoid layout animations and heavy animated GIFs, which consume large amounts of memory on Android (Go edition) [P37].
  Check: static_audit:web:reduced-motion, manual:replace heavy GIFs with static assets or lightweight alternatives and check scroll/transition jank on a low-end device

### Data cost and bundle weight
- **Set and enforce transfer budgets:** Define a byte budget for initial JS, CSS, fonts and media, and keep client-side JS minimal on web routes [P16].
  Check: static_audit:nextjs:client-page, manual:measure cold-load transfer size in DevTools under Slow 3G throttling and compare against the budget [P18]
- **Avoid unnecessary background polling and auto-play media:** Do not auto-download videos or high-res carousels on metered cellular connections (*Judgment*).
  Check: manual:inspect the Network panel on initial load and verify no unrequested video or off-screen media downloads

### Offline and retries
- **Preserve stale content and show freshness:** Keep cached screens readable when offline or revalidating, show how old the cached data is, and provide an explicit retry control [P17].
  Check: static_audit:nextjs:segment-states, static_audit:rn:state-branches, manual:load a data screen, disable network, reload and verify stale content, timestamp and retry button
- **Never discard user input on failure:** Keep form values intact when a submit fails due to a dropped connection, and let the user retry without retyping [P17].
  Check: manual:fill a form, go offline, submit and verify field values persist with a clear retry action
- **Queue offline writes with item status and conflict choice.** Persist offline mutations in a local queue and drain them with backoff when connectivity returns [P46]. Show each item's `pending`, `failed` or `sent` state (*Judgment*), retry with the idempotency rule below, and present a conflict choice whenever the server copy changed while offline [P46].
  Why: silent write drops or blind overwrites lose user work on intermittent links.
  Check: manual:create and edit an item offline, modify the server copy, reconnect and verify pending/sent/failed status, idempotent retry and conflict prompt

### Image weight
- **Modern formats and responsive sizing (web):** Serve AVIF or WebP (AVIF can save more than 50% over JPEG in some cases), provide `srcset` and `sizes` so small screens do not download desktop images, use `decoding="async"` for large images, and always set explicit width and height to prevent CLS [P15, P39].
  Check: static_audit:nextjs:raw-img, static_audit:nextjs:image-dimensions, manual:inspect rendered images in Network panel for WebP/AVIF format and appropriately scaled dimensions
- **Bitmap discipline (Android / mobile):** Downsample large bitmaps to display size, compress PNGs with WebP or lossless optimizers, and avoid GIFs on low-RAM devices [P37].
  Check: manual:check that list thumbnails and detail photos are resized before decode rather than decoding full-resolution assets

### List virtualization
- **Virtualize long lists:** In React Native, `ScrollView` renders every child component at once, increasing memory use and slowing rendering; use `FlatList` (or an equivalent virtualized list) so items render lazily and off-screen items unmount [P40]. Keep heavy computation out of item renderers (*Judgment*).
  Check: static_audit:rn:scrollview-map, manual:scroll a 100+ item list on a low-end Android device and check for dropped frames or memory spikes

### Font loading
- **Use WOFF2 only and subset scripts:** WOFF2 offers up to 30% better compression than WOFF and covers modern browsers; subset fonts to the shipped scripts (Latin, Arabic) rather than loading full multi-script families [P38].
  Check: manual:inspect font requests in DevTools and verify WOFF2 format and per-script subsetting
- **Avoid render-blocking invisible text (FOIT):** Self-host fonts (or `preconnect` to third-party font origins), avoid base64-inlining font binaries into CSS, and set `font-display: swap`, `fallback` or `optional` so slow networks do not block text for up to 3 seconds or indefinitely [P38]. Use the framework's font loader where available (`LUM-PERF-01`).
  Check: static_audit:nextjs:font-loader, manual:throttle to Slow 3G and verify readable fallback text renders immediately without long blank text

### Timeouts and pending states
- **Explicit timeouts and pending feedback:** Set finite request timeouts so requests do not hang indefinitely on stalled 3G links, show a clear pending state on submit, and disable or deduplicate repeat taps (*Judgment*).
  Check: static_audit:nextjs:form-pending, manual:simulate a stalled request or 10 s latency and verify a pending indicator, timeout message and working retry
- **Idempotent writes on retry:** Financial transfers, orders and form submissions must use idempotency keys or server-side deduplication so retrying after a timeout cannot double-charge or create duplicate records (*Judgment*).
  Check: manual:trigger a timeout on a write action, tap Retry once and confirm only one record or transaction is created

## 3. Common failures

- Rendering a 50-item feed inside a React Native `ScrollView` with unresized remote images, triggering out-of-memory kills on 1–2 GB Android phones [P36, P37, P40].
- Wiping form inputs or showing an empty screen when a 3G request drops mid-flight [P17].
- Shipping multi-megabyte full-script font families with default `font-display: block`, leaving headings blank on slow connections [P38].
- Relying on PiP or split-screen workflows on Android (Go edition) devices where those features are disabled [P36].

## 4. Gaps (ask or test; do not assert)

- Exact RAM and OS distribution of the product's own user base (check Play Console / analytics; do not assume Android Go share).
- Current local mobile data pricing per GB (varies by carrier and year; ask the owner, and see [west-africa-senegal.md](west-africa-senegal.md) for Senegal context).
- Exact timeout thresholds (depend on backend SLA and payment-rail latency; confirm with the engineering team).
