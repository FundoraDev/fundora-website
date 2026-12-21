# Marketing review: legal pages and 404

New interface microcopy (English; es/fr/de fall back to English). Source: `i18n/motion/legal-404.ts`.

| Where | Text |
| --- | --- |
| Heading copy button (aria-label) | "Copy link to {title}" |
| Heading copy button, after click | "Copied ✓" |
| Back to top button | "Back to top" |
| Print button | "Print / Save as PDF" |
| Mobile contents toggle | "Show contents" / "Hide contents" |
| Reading progress bar label | "Reading progress" |
| Guide line on legal pages | "Use the contents list to jump to a section." |
| 404 link group label | "Where to?" |
| 404 links | "Home", "Invest", "Insurance", "Programs", "Contact" |

Already in `i18n/motion/en.ts` (reused): "This page isn't here.", "Poke the coin", and the three poke lines.

Notes
- "Last updated" on the legal pages shows the document's own effective date with the existing dictionary label ("Effective Date:"), because the legal data has no separate last-updated field. TODO(content): confirm whether a separate "Last updated" date is wanted.
- The 404 strings are English-only (the 404 renders without route props); the legacy 404 string stays localized when the flag is off.
