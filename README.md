# Pguide

**Choose a plant for the space you have. Learn what to check as it grows.**

A sunny balcony can suit basil and still be a difficult place to keep it watered. Beginners need help deciding whether a plant fits their routine, then turning general advice into observations they can make today. Pguide connects those two decisions in a browser-based gardening journal built for the CrackleHacks Plants theme.

![Pguide home](submission/screenshots/01-home.png)

## English and Arabic · الإنجليزية والعربية

Pguide opens in English. Choose **العربية** in the desktop or mobile navigation for a right-to-left layout with Tajawal typography. Switch back with **EN** at any time. This browser remembers your choice.

Try searching for **ريحان** or **basil**. You can complete the questionnaire, manage your garden and review care reminders in either language. New Gemini assessments and growing guides use the language selected when you submit. Switching languages preserves existing AI responses, nicknames, notes and care history in their original form.

<div dir="rtl" lang="ar">

اختر **العربية** من شريط التنقّل لتصفّح الموقع من اليمين إلى اليسار. ابحث عن الريحان، وأكمل التقييم، وتابع العناية بنباتاتك. تبقى الأدلة المحفوظة وملاحظاتك بلغتها الأصلية.

</div>

## Try it locally

Use Git, Node.js 26 and npm (tested with Node 26.15.1 and npm 11.21.3). New assessments require internet access and a Gemini key with access to the configured model. Follow [Google’s key instructions](https://ai.google.dev/gemini-api/docs/api-key) or open [AI Studio](https://aistudio.google.com/apikey). Check your account’s quota and billing before submitting.

From PowerShell, run

```powershell
git clone https://github.com/rahmafoud231-ops/Pguid-.git
Set-Location Pguid-
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

For an existing checkout, start at the install step in the project root. On macOS or Linux use `npm` and `cp -n .env.example .env`. Edit the local **.env** file in a text editor.

| Variable | Value |
| --- | --- |
| GEMINI_API_KEY | Your private key. Never prefix it with VITE_ or commit it. |
| GEMINI_MODEL | gemini-3.1-flash-lite |
| PORT | 3001 |
| AI_DAILY_LIMIT | 20 assessment attempts per UTC day on this server |

Run `npm.cmd run dev:all` and open the Vite URL (normally [localhost:5173](http://localhost:5173)). Check [API health](http://127.0.0.1:3001/api/health) for an OK response. Health does not call Gemini. Restart both processes after editing the environment. Stop with Ctrl+C.

## Judge walkthrough

1. [Discover](submission/screenshots/02-discover.png) one of 15 plants. Search for basil and open its profile. You can also enter a recognized custom plant or ask for up to five ranked suggestions.
2. Complete the [eight-step assessment](submission/screenshots/03-assessment.png). Try a temperate balcony with full sun, 15–25 °C, a medium pot and a beginner growing food several times a week.
3. Submit once. Review the estimated fit, challenges and [growing guide](submission/screenshots/05-growing-guide.png). Switching recommendations reuses the response.
4. Save a plant with a nickname and date. Open [My Garden](submission/screenshots/06-my-garden.png), record an observation, then open [Today’s Care](submission/screenshots/07-todays-care.png). Check soil, record what you found and inspect the [journal on mobile](submission/screenshots/08-mobile-journal.png).

![Basil suitability estimate from a live assessment](submission/screenshots/04-basil-results.png)

Screenshots use demonstration profiles. Basil results and guidance came from a real Gemini request. The collection screenshot uses a separate synthetic garden fixture.

## Architecture and checks

React 19, JavaScript, React Router, Tailwind CSS, Motion and Lucide run in Vite. Vite proxies /api to loopback Express. The server validates a limited profile, calls Gemini through @google/genai and checks structured JSON with Ajv. The browser stores the resulting guide and schedules care locally. See [architecture](submission/ARCHITECTURE.md).

Run `npm.cmd run lint`, `npm.cmd run test:server` (mocked provider), `npm.cmd run test:care` and `npm.cmd run build`. The build produces frontend assets only. For production on Render, run `npm start` after building. Express serves the frontend and API together. Keep the Gemini key in the server environment.

## Privacy and limits

- Exact locations, notes and observations stay in this browser. Gemini receives selected environmental categories and plant context. Google Fonts may receive font requests.
- Local storage is browser- and origin-specific. Clearing site data loses the journal. Avoid sensitive notes on shared devices. Reminders work while the app is open.
- Server limits include body size, throttling, duplicate protection, timeouts and a local daily counter. Failed provider attempts can count. If limited, check the provider quota and local reset time. No synthetic answer replaces a failed assessment.
- Estimates can be wrong. Verify species, pet risks and growing advice independently. Compare suggested check frequency with your availability. Only you can assess soil moisture.
- Future work could add journal export, more verified species and hosted infrastructure with shared quota controls.

## Credits

See [photo credits and licensing](IMAGE_CREDITS.md) for Unsplash photographers. Catalog profiles link to [NC State Extension](https://plants.ces.ncsu.edu/). Typography uses Cormorant Garamond, DM Sans and Tajawal via Google Fonts. Icons by Lucide. Google Gemini powers assessments. OpenAI Codex assisted with implementation, testing and documentation.
