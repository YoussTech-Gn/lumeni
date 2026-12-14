# UI states

Load in Build mode with [guardrails](guardrails.md) (LUM-STATE-01, LUM-STATE-02 and LUM-STATE-03) and the stack file. Every data-driven or permission-gated view handles the states below explicitly instead of falling through to a blank screen or a false empty message.

## 1. Required states and what each must show

- **Loading.** Show a layout-matched skeleton, progressive shell or progress indicator; prefer skeletons over a centered full-page spinner when the layout is known [P09]. On slow fetches (over 5 s, *Judgment*), say what is loading and offer a cancel or back path.
  Why: silent waits make users assume the app froze and tap repeatedly.
  Check: `static_audit:nextjs:segment-states`, `static_audit:rn:state-branches`, `manual:throttle the network and verify a loading indicator renders immediately without a layout jump`
- **Empty.** Show only after a request has completed with zero results. Say why the list is empty (first-time use, or no match for an active filter) and offer one clear next action (create the first item, clear filters) [R19].
  Why: an unexplained blank canvas looks like a broken page.
  Check: `static_audit:rn:state-branches`, `manual:test both the zero-data and the zero-filter-match view and confirm an action is shown`
- **Error (with retry).** Say what failed in plain language without stack traces, keep any unsaved input, and provide a visible retry control, plus a second way out (go back, contact support) when retries keep failing.
  Why: dead-end error banners or raw error codes strand the user.
  Check: `static_audit:nextjs:segment-states`, `static_audit:rn:state-branches`, `copy_lint:copy:error-no-action`, `manual:simulate a 500 or a timeout and verify the retry action recovers`
- **Offline.** Keep previously loaded content visible while revalidating instead of replacing it with an error screen [P17]. Show an unobtrusive offline indicator, the age of the cached data ("Updated 12 min ago") and a manual retry for when the connection returns [P17].
  Why: wiping cached content on a brief 3G/4G drop destroys work in progress.
  Check: `manual:load data, turn on airplane mode, reload, and confirm stale content, the cached-data age and a retry control remain visible`
- **Partial.** When a screen combines independent sources (dashboard cards, a feed plus recommendations), render the sections that succeeded and keep loading or error-with-retry states inside the failing widget only.
  Why: one secondary widget failing should never block the primary task.
  Check: `manual:fail one secondary endpoint and confirm the primary content stays usable with an inline retry for the failed section`
- **Permission.** Distinguish "not yet asked", "denied once" and "permanently denied or blocked by the OS or role". Before an OS prompt (camera, location, notifications), explain how the permission helps the user's task; if it is denied, say what still works and link to OS settings or a manual alternative.
  Why: cold OS prompts drive denials and leave users stuck with no fallback.
  Check: `manual:deny the permission on a device and verify a non-blocking explanation, a fallback path and a settings link appear`

## 2. Loading is not empty

Never initialize list state as `items = []` and render the empty state whenever `items.length === 0`. Model loading explicitly (`status: "loading" | "success" | "error" | "offline"`, or `isPending` / `data === undefined`) so "No items yet" never flashes during the first fetch.

- **First load:** render the skeleton or loading UI, never the empty state.
- **Revalidation (pull-to-refresh or background refetch):** keep the existing items on screen with a subtle refresh indicator; do not swap back to a full-screen spinner.
- **Check:** `static_audit:rn:state-branches`, `manual:record a slow-3G first load and verify no frame shows the empty state before the response arrives`

## 3. Per-stack implementation pointers

- **Next.js App Router.** Add `loading.tsx` for segment streaming and granular `<Suspense>` around independent async widgets so partial data streams in [P20]. Add an `error.tsx` Client Component calling `retry()` (Next.js 16.3+) or `reset()` (earlier versions), `global-error.tsx` for root layout failures, and `not-found.tsx` for missing dynamic records [P21], [P24].
  Check: `static_audit:nextjs:segment-states`, `static_audit:nextjs:not-found-dynamic`
- **React Native and Expo.** Branch explicitly on `isLoading`, `isError` and offline status before rendering list content. Pass `ListEmptyComponent` to `FlatList` or FlashList only once the first fetch has resolved (`!isLoading && !isError`), and use `RefreshControl` to keep stale items visible during revalidation.
  Check: `static_audit:rn:state-branches`, `manual:verify ListEmptyComponent does not render while isLoading is true`
- **Generic web.** Mark loading regions with `aria-busy="true"` and announce state changes (loaded counts, inline errors, offline transitions) through `aria-live="polite"` (`assertive` only for urgent errors). Keep retry controls keyboard-focusable.
  Check: `manual:inspect aria-busy and aria-live during loading-to-error and retry transitions`

## 4. Writes, waits and interruptions

- **No-flash loading.** Responses under 0.1 s feel instant and delays under 1.0 s normally need no special indicator [M15]. Delay showing a spinner or skeleton (for example 200–300 ms, *Judgment*) and, once shown, keep it visible for a minimum time (300–500 ms, *Judgment*) so fast loads do not flicker [P42]. On React transitions, wrap non-urgent updates in `startTransition` so already-revealed content stays visible instead of flashing back to a `<Suspense>` fallback [P41].
  Why: sub-second spinner flashes make fast screens feel janky and unstable.
  Check: `manual:test a 100 ms and a 400 ms response and verify fast loads do not flash a spinner and shown indicators hold cleanly`
- **Optimistic updates with rollback.** Update the UI ahead of the server only for reversible, likely-to-succeed actions (likes, bookmarks, toggles); never for payments, transfers or deletions. On failure, restore the previous state and say what failed next to the item. For React `useOptimistic`, see [Next.js forms](../stacks/nextjs.md#3-forms).
  Why: unrolled-back optimistic states mislead users into thinking failed writes succeeded.
  Check: `manual:force an optimistic write to fail and verify the item reverts with an inline error`
- **Unsaved changes and expired sessions.** Warn before leaving a dirty form: on the web, attach `beforeunload` only while unsaved changes exist (noting mobile browsers fire it unreliably) [P43] and add a router guard such as React Router `useBlocker` [P44]; on mobile, use React Navigation `usePreventRemove` or `beforeRemove` [P45]. If a session expires mid-write, re-authenticate without discarding the form input (*Judgment*).
  Why: accidental navigation or token expiry wipes out completed work.
  Check: `manual:edit a form, trigger Back or tab close to verify the warning, and expire the session before submit to confirm input survives re-auth`
- **Offline writes.** Queue offline mutations locally, show per-item sync status and surface conflicts on reconnect; see [Offline and retries](../contexts/low-end-android-and-network.md#offline-and-retries).
  Why: dropping writes offline forces users on unstable networks to redo tasks.
  Check: `manual:submit a write offline, reconnect and verify queued status, retry and conflict handling`
