# Pguide

## Tagline

From “Will it grow here?” to “What should I check today?”

## Short description

Pguide helps beginners choose plants and care for them in English or Arabic. A Gemini assessment turns the conditions in your space into a growing guide you can follow in your garden journal.

## Inspiration

A calendar can remind you to water basil. It can’t tell you whether the soil is still damp. That small gap between an instruction and a decision inspired our approach to the Plants theme. We wanted a beginner to know what to look for before reaching for the watering can.

## What it does

Explore 15 plant profiles, check a recognized plant by name or ask for ranked suggestions. Eight steps capture conditions like sunlight, temperature, space, experience, time and pet access. Pguide explains the estimated fit and what might need to change.

Save a plant and its guide to My Garden. Give two pots of the same herb different names and track them separately. Today’s Care turns guidance into adjustable checks. You can record moist soil, confirm watering, postpone a task or correct a journal entry. The goal is to help people avoid unnecessary watering and learn from their own plants.

Try searching for basil in English or ريحان in Arabic. The EN / العربية switch works on phones and desktops. In Arabic, the layout reads right to left, from the first question to the daily care checklist. New guides use your chosen language, while saved advice and personal notes keep their original wording.

## How we built it

We built a React interface around a small Express API. The server sends Gemini a constrained environmental profile and plant context. It checks structured responses before displaying them. A browser-local scheduler uses the saved guide and care availability, so opening the garden each morning needs no new model call.

## Challenges we ran into

A guide can suggest daily checks even when a gardener has only a few free days. We separated the guidance from the reminder schedule and made the difference visible. Missed days also needed careful handling. Each routine keeps one outstanding check instead of building up a backlog.

## Accomplishments we are proud of

We connected a real balcony basil assessment to a saved plant and recorded a still-moist soil check in its journal. The same guide stays available after refresh. We also preserved earlier garden records through a branding change.

## What we learned

A valid JSON response can still contain advice that’s hard to follow. Showing the reasoning, keeping estimates visible and letting the gardener report actual conditions all matter.

## What’s next for Pguide

Expand the reviewed plant catalog, add journal export and test the care routine with beginner gardeners over several growing cycles.

## Technologies used

JavaScript, React, React Router, Vite, Tailwind CSS, Motion, Lucide, Node.js, Express, Google Gemini, Google Gen AI SDK, Ajv, localStorage.

## Project credits

Google Gemini for plant assessments. OpenAI Codex assisted with coding, testing and documentation. Plant references from NC State Extension. Unsplash photographers are credited individually in IMAGE_CREDITS.md in the source repository. Cormorant Garamond, DM Sans and Tajawal via Google Fonts. Icons by Lucide. The collection image shows a synthetic garden. The basil assessment and guide screenshots show real Gemini output for a demonstration profile.
