# Playbook: social, content and media
Load for feeds, creator/consumer platforms, messaging, news, video/audio streaming, communities.

## Lens weights (judgment)
UX: **time-to-first-content (high)**, content discovery and orientation (high), creation/posting flow (high for creator side), safety, privacy and moderation controls (high), notification control (medium-high), wellbeing and honesty about engagement mechanics (medium-high).
UI: content-first layout and legibility (high), media performance (high), consistent interaction patterns (high), accessibility of media: captions, contrast, motion (high).

## Sourced practice
- Infinite scroll: reduces interruptions (a cited study found even short interruptions can make users change task on a social ecommerce platform) and suits social/entertainment/news; problems: illusion of completeness, lost position, unreachable footer; mitigations: Load More button or paged landmarks [R11].
- Navigation: show primary navigation, indicate current location, use familiar labels [R08].
- Privacy and permissions: ask for permission only when clearly needed, avoid launch-time prompts unless required, write a clear purpose string [P19].
- Sign-in: delay, ask only in exchange for value [P05].
- Loading: show something quickly, background loading, indicate progress [P09].
- Media accessibility: captions and transcripts for vital audio/video information; Reduce Motion for animation [P01], [P14].
- Engagement mechanics are design decisions with ethical weight: Duolingo's company-reported test that separated streaks from daily goals raised 7+-day streaks by over 40% but is a retention mechanic; read it as a case, not a benchmark for your product [R17]. Audit for pressure tactics (hard-to-dismiss prompts, guilt copy, fake urgency) with evidence only; For misleading countdown examples see FTC Appendix A [L01 partly].
- Offline and low-data: see audience-and-context.md [P17].

## Common failures
Cold start with empty feed and no onboarding of interests; autoplay with sound; content reflow causing mis-taps; no way to mute/block/report; notification overload with no granular control; creation flow loses drafts; media not accessible (no captions); infinite feed with no end state; account walls before content.

## Benchmarks
Peers named by the owner; HIG/Material for platform behavior. No design write-ups of specific social platforms were researched.

## Gaps
Moderation UX, creator tools, recommendation transparency, WhatsApp-first sharing patterns in West Africa [C05, C06 excerpt only], child safety law [L06].
