# Creasy & Bramble · Family archive

An interactive family history for the Creasy, Howard, Bramble, Page and Chapman
lines of Norfolk and East Anglia. Twelve generations, 65 named people, and a
register reference behind every claim that has one.

**Live site:** see the repository's Pages URL.

## Why this repository exists

The research is worked on by more than one person and more than one AI
assistant. Git is the shared ground: every change is a diff, every claim has an
author and a date, and a wrong turn can be reverted rather than argued about.
The commit history is the research log.

## Layout

| File | What it is |
| --- | --- |
| `data.json` | The research. People, register references, sources, events, family stories. **Edit this.** |
| `index.html` | The page shell: styling, layout, the tabs. Rarely needs changing. |
| `app.js` | The renderer — fan chart, tree, map, timeline, profiles. Reads `data.json`. |

`index.html` fetches `data.json` at load, so **opening the file directly from
disk will not work** (the browser blocks `fetch` on `file://`). Run a local
server instead:

```bash
python3 -m http.server 8731
```

## The shape of `data.json`

- `P` — people, keyed by id. Maternal ids follow ahnentafel numbering from
  Karen (3): 6 Gordon, 7 Beryl, 12/13 and 14/15 their parents.
- `R` — register references, a flat list. A person's `src` entries cite these
  **by 1-based position**, as strings. Appending is safe; reordering or
  deleting breaks every citation after it. Don't.
- `S` — sources, `key → [label, url]`.
- `events` — `[date, place, title, text, "space separated person ids"]`,
  kept in chronological order.
- `chapters` — the family stories, same trailing id format.

## Rules for contributors, human or otherwise

1. **Never invent a relationship, a date or an occupation.** An absent fact
   stays absent. "Unknown" is a legitimate value and appears throughout.
2. **Cite the record.** A new claim adds an entry to `R` or `S` and references
   it. A claim with no citation is an opinion.
3. **Use the status vocabulary honestly.** `Family` — confirmed by the family.
   `Census` — a household supports it. `Likely` and `Possible` — inferences,
   in descending confidence. `Open` — the person is unidentified.
   Inferences do not quietly become facts.
4. **Challenge what is already here.** Several links in this tree rest on
   nothing stronger than a shared address or a shared surname, and the
   profiles say so. Evidence against a claim is as welcome as evidence for it,
   and belongs on the profile next to the claim it undermines.
5. **Say what a record cannot show.** An index entry is not a certificate.
   Registration districts identify registrations, not necessarily where an
   event happened.
6. **Keep the page and any external copies in step**, and keep the timeline
   sorted.

## Open questions

- **Beryl Jean Page's parents.** Her 1934 Norwich birth gives Chapman as the
  maternal surname and nothing more. Isaac G Page and Minnie S Page shared a
  Norwich address in 1939 and are the leading candidates, but *no record
  connects them to Beryl*. Her birth certificate would settle it. Everything
  on the Page and Chapman lines beyond her hangs on this single unproven step.
- **Which Aylsham couple Minnie Sarah Chapman belongs to.** Two Chapman men
  married Rudd women there: Frank Kendall Chapman to Emma Matilda Rudd in 1893,
  William Chapman to Edith Rudd in 1896. The 1896 marriage fits her 1897 birth
  better, but only on spacing. A census household would decide it.
- **Sydney Augustine Bramble's link to Gordon.** He is identified as a man —
  born 6 May 1903 at St Marylebone, a Second World War service record, died at
  Battle in 1969 — but his 1959 remarriage at Battle, weeks after Mabel's
  death, argues against the 1924 Hampstead marriage being Gordon's parents.
  His 1903 registration carries no maternal surname, so the index cannot reach
  his own parents either.
- **Gordon Sydney Bramble is secure.** Exactly one Gordon Bramble birth,
  marriage and death exists in the whole England and Wales index. He was born
  in Hampshire, not Norfolk — the Norfolk Bramble clusters are not his family.
