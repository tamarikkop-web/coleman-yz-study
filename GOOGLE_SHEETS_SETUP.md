# Google Sheets persistence setup

Completed survey responses are saved by the existing server route:

```text
POST /api/save-survey-result
```

The browser does not call Google Apps Script directly. The Next.js route validates the answers, recalculates the archetype server-side, creates the timestamp and response UUID, then sends the row to the Apps Script Web App.

## Responses sheet header

The `Responses` sheet must use this exact **43-column** header in row 1, with the same names and order:

```csv
submitted_at,response_id,generation,position_level,work_format,primary_archetype,secondary_archetype,is_hybrid,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17,q18,q19,q20,q21,q22,q23,q24,q25,q26,q27,q28,answers_json,scores_json,utm_source,utm_medium,utm_campaign,utm_content,utm_term
```

Do not add the request authentication field `secret` to the sheet header. It is part of the POST body but is not response data.

The individual `q1`–`q28` cells contain raw stable answer IDs. `generation` is normalized to `Y` or `Z`; `position_level` and `work_format` contain the current human-readable Russian labels. `answers_json` and `scores_json` contain serialized JSON strings.

## Required environment variables

Configure both variables only in the server environment:

```dotenv
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
GOOGLE_APPS_SCRIPT_SECRET=replace-with-a-long-random-secret
```

- Do not prefix either variable with `NEXT_PUBLIC_`.
- `GOOGLE_APPS_SCRIPT_URL` must be the deployed Web App `/exec` URL, not the Apps Script editor URL or `/dev` test URL.
- `GOOGLE_APPS_SCRIPT_SECRET` must exactly match the secret configured in Apps Script Properties.
- Do not commit real environment values to the repository.

## Request and response contract

The Next.js route sends a flat JSON object with:

1. `secret`, used only by Apps Script for authentication.
2. The 43 sheet fields in the exact header order above.

Apps Script should map the fixed header names to values instead of appending `Object.values(payload)`, because `secret` is intentionally not a sheet column.

A successful Apps Script response must be JSON:

```json
{
  "ok": true,
  "responseId": "the-response_id-from-the-request"
}
```

The Next.js route returns its generated `response_id` to the browser after Apps Script confirms success. Non-2xx responses, invalid JSON, and responses without `ok: true` are treated as save failures and logged. The result modal is already displayed before persistence runs, so a storage failure does not block the respondent from viewing the result.

## Apps Script deployment notes

The existing Apps Script Web App should be configured as follows:

- Deploy as a **Web app**.
- Execute as the account that owns or can edit the target spreadsheet.
- Allow the access level required for anonymous server-to-server POST requests.
- Keep the shared secret in Apps Script Properties, not in source code or the spreadsheet.
- Validate the supplied `secret` before writing.
- Write to the worksheet named `Responses`.
- Map each row using the fixed 43-column header.
- Use `LockService` around row allocation/write if concurrent submissions are possible.
- Return JSON with `ok: true` after the row has been written.
- Ensure free-text `q28` is written as literal text so values beginning with `=`, `+`, `-`, or `@` cannot be interpreted as spreadsheet formulas.

If Apps Script code changes, create a new deployment version or update the existing deployment as appropriate, then confirm that `GOOGLE_APPS_SCRIPT_URL` still points to the active `/exec` deployment.

## Local testing

1. Create or update `.env.local` with the two server-only variables:

   ```dotenv
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
   GOOGLE_APPS_SCRIPT_SECRET=your-matching-test-secret
   ```

2. Restart the Next.js development server after changing environment variables.

3. Complete all 28 survey questions in the local app and submit the survey.

4. Confirm that the result modal appears immediately.

5. In the `Responses` sheet, verify that exactly one new row appears and check:

   - `submitted_at` is an ISO UTC timestamp;
   - `response_id` is a UUID;
   - `generation` is `Y` or `Z`;
   - `position_level` and `work_format` are readable labels;
   - `q1`–`q27` are raw IDs such as `q1_a1`;
   - `q28` contains the submitted free text;
   - `answers_json` and `scores_json` are valid JSON;
   - missing UTM values are empty cells.

6. Test UTM capture by opening the local page with parameters, for example:

   ```text
   http://localhost:3000/?utm_source=local_test&utm_medium=manual&utm_campaign=sheets_check&utm_content=variant_a&utm_term=hr
   ```

7. Temporarily use an incorrect secret and submit another response. Confirm that the result modal still appears, no row is written, and the server/browser logs contain the storage-neutral message `Survey result save failed`. Restore the correct secret afterward.

8. Test `q28` with text beginning with `=` and confirm it remains literal text in Sheets.

## Vercel production setup

1. Open the Vercel project and go to **Settings → Environment Variables**.

2. Add:

   - `GOOGLE_APPS_SCRIPT_URL`
   - `GOOGLE_APPS_SCRIPT_SECRET`

3. Enable them for **Production**. Add separate values for Preview/Development only if those deployments should write to a sheet; preferably use a separate test spreadsheet/deployment outside production.

4. Confirm neither name uses the `NEXT_PUBLIC_` prefix.

5. Redeploy the application so the new server environment is loaded.

6. Complete one production survey using identifiable test UTM values.

7. Verify one row in `Responses`, all 43 columns, and matching `response_id` behavior.

8. Review Vercel function logs for `/api/save-survey-result`. There should be no `Survey result save failed` warning for the test submission.

9. Remove any production test row only after recording that the end-to-end verification passed.

## Scope notes

- `/api/submit` is not used or modified by this integration.
- Completed survey responses are persisted to the Google Sheets `Responses` sheet through `/api/save-survey-result`.
- Event persistence is currently disabled. `/api/event` validates the supported `share_result` and `download_card` names, then returns a successful no-op response so analytics availability cannot break result buttons.
- No `Events` sheet is required for the current deployment.
- Event tracking can be enabled later by defining a separate Events schema and Apps Script handler. It should remain operationally independent from completed-response persistence.
- The Supabase package and server helper are still referenced by the unused `/api/submit` route; do not remove them without separately retiring or migrating that route.
- UI, survey flow, validation, scoring, archetype content, result modal, and PNG card mapping are unchanged.
