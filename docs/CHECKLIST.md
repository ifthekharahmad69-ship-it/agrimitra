# AgriMitra AI development checklist

## Built (code written, compiles, builds)
- [x] Phase 1: monorepo, Next.js 16 / React 19 / Tailwind 4
- [x] Phase 2: landing page and design system (verified by screenshot at desktop and mobile widths)
- [x] Phase 3: Supabase auth pages (register, login, logout, password recovery, profile)
- [x] Phase 4: dashboard (derived notifications only) and diagnosis history
- [x] Phase 5: FastAPI routes: predict, assistant chat and voice, farmer profile, detections, reports, health
- [x] Phase 6: EfficientNet-B0 loader and preprocessing (loads once at startup)
- [x] Phase 7: upload UI with camera capture, preview, progress, loading state
- [x] Phase 8: result page, low-confidence warning, knowledge seed (unverified), PDF report
- [x] Phase 9: Groq service with knowledge-base grounded prompt
- [x] Phase 10: Sarvam speech-to-text and text-to-speech, microphone UI
- [x] Phase 11: manifest, icons, install prompt, minimal service worker (no offline AI)
- [x] Rate limiting, upload validation, safe errors, .env examples

## Verified here
- `npm run build`, `tsc` and `eslint` pass; pages render; missing Supabase env shows a setup notice.
- Backend compiles; auth-protected routes return 401 without a token; PDF builds; assistant prompt assembly tested with mocks; /health and upload validation tested with PyTorch stubbed.
- Sarvam request shapes were checked against Sarvam's published API docs.

## NOT verified (needs your keys, checkpoint or deployment)
- [ ] Real model inference with your checkpoint (and that class order matches your training labels)
- [ ] Supabase: running the SQL, sign-up trigger, RLS, storage upload and signed URLs (supabase-py behaviour was written from its documented API, not run)
- [ ] Live Groq answers and Sarvam voice round trip
- [ ] Browser microphone recording and playback on real devices
- [ ] PWA install on a phone
- [ ] Telugu and Hindi UI strings reviewed by a native speaker

## Not built
- [ ] Optional 3D avatar (Three.js is installed but unused)
- [ ] Verified management recommendations (need a cited source)
- [ ] Telugu/Hindi translation of long marketing and agronomy copy (UI chrome and assistant are translated)
