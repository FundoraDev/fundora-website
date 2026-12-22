# New microcopy for marketing and compliance sign-off

Every string below is new UI text for the interactive experience (not taken
from the existing pages). Source: `i18n/motion/en.ts`. es/fr/de show the English
text until translations are supplied. Each PR adds its own strings here.

## Phase 1: foundation (updated for the PR #11 fixes)
Demo-wallet messages (shown in the guide bubble, the wallet card and read out by the screen-reader live region). None says "transaction" or "payment":
- "Set aside {amount} in the demo."
- "Not enough demo money for that. Tap Refill to top up."
- "Cover added to the demo plan." / "Cover removed from the demo plan."
- "Set aside {amount} for the next generation."
- "Demo wallet refilled."

Guide line for each page (shown after the hero scrolls away; chapters will add their own):
- Home: "Tap a pillar, or let me walk you through all three."
- About: "This is who we are. Scroll to meet the founder."
- Invest: "Pick a product to see how it works."
- Protect: "Switch on each cover and watch the shield fill in."
- Insurance: "Choose a plan to see what it covers."
- Programmes: "Not sure which programme fits? Start with the guide at the bottom."
- Contact: "Copy a detail, or choose a time to talk."
- Download: "Pick your store, or scan the code on your computer."
- FAQ: "Search, or pick a topic to find your answer."
- Legal pages: "Use the contents list to jump to a section."
- Anything else: "Tap anything that glows to try it."

QA page only (`/fx-lab`, a 404 unless the server is started with `FX_LAB=1`; never public): its guide lines, and the three value sentences, which are the brief's own wording for Home.

Earlier Phase 1 strings (still in use):
- Demo badge: "Demo money · illustrative only"
- Wallet dock labels: Demo wallet, Cash, Invested, Protected, Legacy, Refill
- Guide: "Hi, I'm your Fundora guide. Scroll, or tap anything that glows." and "Tap anything that glows to try it."
- 404: "This page isn't here.", "Poke the coin", and three replies
- Toggle/aria labels for theme, sound, festive lights, notifications, guide

## Placeholders still needing content (`TODO(content):`)
- FACAP wheel detail text per area (Income, Investing, Protection, Long-term planning)
- Consultation booking URL and the Contact time slots
- Legal pages "Last updated" dates
- Home "Recommended for you" heading: proposed neutral wording "A good place to start" (compliance to confirm before Phase 2)

## Phase 1B: nav and footer
- Nav: "I am a" (world switcher group label), Professionals / Families / Business, Menu, Close menu, Sound, Festive lights, Notifications, "{count} new", Home
- Footer: Copy email, Copy number, Copied ✓, Open in Maps, Email, Phone, Office, "Scan with your Android phone's camera to get the app on Google Play." (from the brief), "Motion preview. All money shown is demo money and illustrative only."

## Festive mode, loading badge and single icon (PR: feat/festive-and-polish)
Greetings the guide says once per visit while the admin has a season on (English; es/fr/de show English until translated):
- New Year: "Happy New Year from all of us at Fundora."
- Easter: "Happy Easter from Fundora."
- Ramadan: "Ramadan Kareem from Fundora."
- Eid al-Fitr and Eid al-Adha: "Eid Mubarak from all of us at Fundora."
- Mawlid: "Wishing you a blessed Mawlid."
- Workers' Day: "Happy Workers' Day from Fundora." / Children's Day: "Happy Children's Day from Fundora."
- Democracy Day: "Happy Democracy Day from Fundora." / Independence Day: "Happy Independence Day, Nigeria."
- Christmas: "Merry Christmas from all of us at Fundora."
Also: the loading badge's screen-reader label "Loading". The admin screen's own wording (season names and "usually" timing hints) is in the admin repo's PR.

- Christmas mode adds falling snow over the whole site (no new copy). It follows the admin season exactly like the lights.
