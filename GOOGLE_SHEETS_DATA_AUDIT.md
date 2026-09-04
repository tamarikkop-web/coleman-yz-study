# Google Sheets data audit

## Scope and summary

This audit covers completed survey responses only. It does not propose changes to the UI, survey flow, validation, scoring, archetype copy, result modal, sharing, or PNG generation.

- The survey contains **28 questions** in **7 blocks**.
- The ordered question IDs are contiguous and unique: `q1` through `q28`.
- All 28 questions are required.
- `q1`–`q3` are respondent metadata questions.
- `q4`–`q27` contribute to archetype scoring.
- `q28` is required free text (maximum 2,000 characters) and does not contribute to scoring.
- The live UI saves through `POST /api/save-survey-result`. The separate `POST /api/submit` route is not called by the current survey component.

Primary sources:

- `data/questions.ts` — block order, question order, options, required flags, and analytics metadata.
- `components/Survey.tsx` — active completion and save flow.
- `lib/saveSurveyResult.ts` — client request to `/api/save-survey-result`.
- `app/api/save-survey-result/route.ts` — active validation, result calculation, metadata extraction, and Supabase insert.
- `lib/calculateArchetype.ts` and `data/scoring.ts` — result shape and scored question mapping.
- `lib/utm.ts` — accepted UTM keys.

## 1. Survey question IDs in order

| Order | Block ID | Question IDs | Purpose |
|---:|---|---|---|
| 1 | `profile` | `q1`, `q2`, `q3` | Respondent metadata |
| 2 | `digital-anthropology` | `q4`, `q5`, `q6`, `q7`, `q8` | Scored questions |
| 3 | `work-processes` | `q9`, `q10`, `q11`, `q12`, `q13` | Scored questions |
| 4 | `success-metaphors` | `q14`, `q15`, `q16`, `q17` | Scored questions |
| 5 | `loyalty-boundaries` | `q18`, `q19`, `q20`, `q21`, `q22` | Scored questions |
| 6 | `future-work` | `q23`, `q24`, `q25`, `q26`, `q27` | Scored questions |
| 7 | `final-quote` | `q28` | Required free-text answer |

Exact flat order:

```text
q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18, q19, q20, q21, q22, q23, q24, q25, q26, q27, q28
```

**Confirmed total: 28 questions.**

The exported `allQuestions` array is produced with `surveyBlocks.flatMap(...)`, so this source order is also the validation/export order.

## 2. Respondent metadata fields

The `analyticsField` properties in `data/questions.ts` establish these mappings:

| Export field | Source question | Raw answer values in `answers` | Active save-route value |
|---|---|---|---|
| `generation` | `q1` | `q1_a1`, `q1_a2` | `Y` or `Z` after label lookup and normalization |
| `position_level` | `q2` | `q2_a1`…`q2_a6` | Russian option label |
| `work_format` | `q3` | `q3_a1`…`q3_a6` | Russian option label |

Current option-label meanings:

- `q1_a1` → `1981–1995 — поколение Y`; normalized to `Y`.
- `q1_a2` → `1996–2010 — поколение Z`; normalized to `Z`.
- `q2_a1`…`q2_a6` → `Начальная позиция`, `Специалист / менеджер`, `Руководитель группы / направления`, `Руководитель отдела`, `Топ-менеджер`, `Сейчас не работаю, но был(а) рабочий опыт`.
- `q3_a1`…`q3_a6` → `Офис`, `Гибрид`, `Удалёнка`, `Сменный / производственный график`, `Проектная занятость / фриланс`, `Сейчас не работаю`.

For migration compatibility, keep these active-route metadata representations. Store the stable raw option IDs separately in `q1`, `q2`, `q3` and in `answers_json`.

### Result/archetype fields

`calculateArchetype(answers)` returns:

| Field | Type/meaning |
|---|---|
| `scores` | Object with numeric scores for `strategist`, `navigator`, `crisis_player`, `human_system`, and `explorer` |
| `primary_archetype` | Highest-ranked archetype ID |
| `secondary_archetype` | Second-ranked archetype ID only when the result is hybrid; otherwise `null` |
| `is_hybrid` | Boolean; currently true when the top-two score gap is `<= 1` |
| `result_slug` | Same archetype ID as `primary_archetype` |

Allowed archetype IDs are:

```text
strategist, navigator, crisis_player, human_system, explorer
```

The active save route also builds `meta.archetype_title` and `meta.archetype_description`. These are derived display copy, not required analytical fields. They should not be duplicated in the recommended sheet unless a stakeholder explicitly needs snapshot copies of result text.

The recommended header omits `result_slug` because it currently duplicates `primary_archetype`. Add it only if backward-compatible exports depend on the old Supabase payload shape.

## 3. Recommended Google Sheets header row

This header contains **43 columns**:

```csv
submitted_at,response_id,generation,position_level,work_format,primary_archetype,secondary_archetype,is_hybrid,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17,q18,q19,q20,q21,q22,q23,q24,q25,q26,q27,q28,answers_json,scores_json,utm_source,utm_medium,utm_campaign,utm_content,utm_term
```

Recommended cell representation:

| Columns | Representation |
|---|---|
| `submitted_at` | Server-generated ISO 8601 UTC timestamp, for example `2026-09-04T12:34:56.789Z` |
| `response_id` | Server-generated UUID; use the same value in the Apps Script request, sheet row, and API response |
| `generation` | Preserve current normalized value: `Y` or `Z` |
| `position_level`, `work_format` | Preserve current human-readable option labels |
| `primary_archetype`, `secondary_archetype` | Stable archetype IDs; use an empty cell for a non-hybrid `secondary_archetype` |
| `is_hybrid` | A real boolean (`TRUE`/`FALSE` in Sheets), not a string |
| `q1`–`q27` | Raw stable option value such as `q12_a3` |
| `q28` | Raw free text after the existing validation limit |
| `answers_json` | `JSON.stringify(answers)`; retains the complete raw answer object for reprocessing |
| `scores_json` | `JSON.stringify(result.scores)` |
| UTM columns | Trimmed strings, limited to 200 characters by the existing `pickUtm`; empty when absent |

Keeping both flat `q1`–`q28` columns and `answers_json` is intentional: flat columns are convenient for Sheets analysis, while the JSON snapshot is safer for future schema changes and score audits.

If operational diagnostics are wanted, append `page_path` and `user_agent` after `utm_term`. They exist in the current Supabase payload but were not included in the requested header.

## 4. Current save path

The active browser flow is:

1. `components/Survey.tsx` validates the current block and calculates the result locally so the result modal can open immediately.
2. It collects `page_path` and all URL query parameters, then calls `saveSurveyResult(...)` without blocking the UI.
3. `lib/saveSurveyResult.ts` sends `{ answers, result, page_path, utm }` to `POST /api/save-survey-result`.
4. `app/api/save-survey-result/route.ts` validates `answers` and recalculates the archetype server-side. The client-supplied `result` is currently ignored, which is the correct trust boundary to retain.
5. The route derives respondent metadata, constructs the persistence payload, inserts it into the Supabase `survey_responses` table, and returns the inserted row ID as `responseId`.
6. The UI replaces its temporary local response ID with the returned persisted ID when available.

There is also `app/api/submit/route.ts`. It performs validation, rate limiting, scoring, and a Supabase insert, but no current client code calls `/api/submit`. It stores raw `q1`–`q3` answer IDs in the metadata fields, unlike the active `/api/save-survey-result` route, which stores labels and normalizes generation. This difference should be resolved deliberately rather than copied into the Sheets migration.

`app/api/event/route.ts` separately writes result interaction events to Supabase. Replacing completed-response storage does not automatically migrate event storage.

## 5. Changes needed for Google Apps Script

### Next.js server route

Change `app/api/save-survey-result/route.ts`, while retaining its current request validation and server-side `calculateArchetype(answers)` call:

1. Remove the Supabase client creation and `survey_responses.insert(...)` call from this route.
2. Configure server-only environment variables such as:
   - `GOOGLE_APPS_SCRIPT_URL`
   - `GOOGLE_APPS_SCRIPT_SECRET`
3. Generate `submitted_at` and `response_id` in the Next.js route. `crypto.randomUUID()` is suitable for `response_id`.
4. Construct one explicit flat object in exactly the same order/shape as the header:
   - derived metadata;
   - server-calculated result fields;
   - `q1` through `q28` from validated `answers`;
   - stringified `answers_json` and `scores_json`;
   - the five allow-listed UTM values.
5. POST that object as JSON from the server route to `GOOGLE_APPS_SCRIPT_URL`. Include the shared secret in the JSON body; do not expose either setting through `NEXT_PUBLIC_*` variables and do not call Apps Script directly from the browser.
6. Treat a non-2xx response, invalid JSON, or `{ ok: false }` as a save failure. Add a bounded request timeout so a stalled Apps Script deployment cannot hold a server invocation indefinitely.
7. On success, return the existing client contract: `{ ok: true, responseId }`. This avoids UI changes.
8. Preserve the current non-blocking survey UX unless product requirements explicitly change: the result modal currently appears before persistence completes.

The client helper can keep its URL and response shape. Its Supabase-specific warning strings should be renamed to storage-neutral messages such as `Survey result save failed`.

### Google Apps Script web app

The Apps Script `doPost(e)` implementation should:

1. Parse `e.postData.contents` as JSON.
2. Compare the supplied shared secret with a value stored in Apps Script Properties; reject mismatches.
3. Validate required keys and ensure `response_id` is present.
4. Acquire a `LockService` script lock before writing, to prevent concurrent submissions from targeting the same row.
5. Select the intended spreadsheet and worksheet by fixed configured IDs/names.
6. Build the row from a fixed header constant (or validate row 1 against it) rather than relying on JavaScript object iteration order.
7. Append/set exactly one row and release the lock in `finally`.
8. Return JSON such as `{ "ok": true, "responseId": "<same UUID>" }` with `ContentService`.
9. Log errors without logging the shared secret or full respondent free text.

Deploy the web app to execute as the sheet-owning account and allow access appropriate for server-to-server calls. The shared secret is application-level protection because an Apps Script web-app endpoint that accepts anonymous requests is otherwise public.

### Data safety details

- Prevent spreadsheet formula injection. `q28` is user-controlled free text; values beginning with `=`, `+`, `-`, or `@` must be written as literal text (for example, prefix with an apostrophe or preformat the destination range as plain text).
- Use the validated server-side `answers`, not the client-supplied result, to populate columns and calculate scores.
- Make `response_id` idempotent if retries are introduced: before append, check whether that ID already exists, or maintain an indexed ID lookup strategy as volume grows.
- Keep the five-parameter UTM allow-list from `lib/utm.ts`: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`.
- Do not use option labels as the only stored question answers. Labels can change; raw option IDs are stable analytical keys.

## 6. Migration boundary

For the requested completed-response migration, the files that need implementation changes later are primarily:

- `app/api/save-survey-result/route.ts` — replace persistence adapter and flatten the row.
- `lib/saveSurveyResult.ts` — only storage-neutral logging/error wording is needed if the API contract remains unchanged.
- Apps Script project — add authenticated, locked row append and JSON response.
- Environment/deployment configuration — add the Apps Script URL and shared secret.

No changes are required to:

- `components/Survey.tsx` or other UI components;
- `lib/calculateArchetype.ts` or `data/scoring.ts`;
- `data/archetypes.ts` or result copy;
- `components/ResultModal.tsx`;
- PNG/card download mapping.

If the goal is to remove Supabase from the entire project rather than only completed survey responses, separately migrate or retire `app/api/event/route.ts` and the unused `app/api/submit/route.ts`, then remove `lib/supabaseServer.ts`, Supabase environment variables, and `@supabase/supabase-js` only after confirming no remaining imports.
