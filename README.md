# Creasy & Bramble · Family archive

An interactive family history for the Creasy, Howard, Bramble, Page and Chapman
lines of Norfolk and East Anglia. Twelve generations, 123 named people, and a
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

The **Tree** tab lays itself out from `parents` and `links`, so new people appear without any drawing.
Card colour shows certainty, shaded areas show the four grandparents' branches, and the thick line
follows the Creasy and Bramble surnames.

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

Three of the four questions that stood here were answered in December 2026,
when the family supplied a framed Page and Chapman chart, a handwritten
Bramble and Smith chart, and a 2009 descendant tree of Samuel Creasy. None of
the three carries an author or a source, so every testable claim in them was
checked against the free index before being recorded. See `family-docs.md`
in the research notes for the transcription.

**Answered**

- **Beryl Jean Page's parents** are Isaac George Page (1888–1952) and Minnie
  Sarah Chapman (1897–1958). The framed chart names them; the index confirms
  the 1888 Loddon birth, the 1919 Yarmouth marriage, the 1897 Aylsham birth
  and both deaths. Only two Page marriages in all Norfolk between 1912 and
  1935 have a Chapman spouse, and the other belongs to a Watton family. No
  Page birth with the maternal surname Chapman is registered anywhere in
  Norfolk between 1919 and 1933, so Beryl was an only child. Her birth
  certificate would still settle it outright; everything here is inference
  from two independent sources agreeing, not a single document.
- **Minnie Sarah Chapman belongs to the 1896 Aylsham couple**, William
  Chapman and Edith Rudd, married at Hackford. The chart names them, which
  decides what the index alone could not.
- **Sydney Augustine Bramble is Gordon's father.** The 1924 Hampstead
  marriage to Mabel Mary Smith is the only Bramble and Smith marriage in
  England and Wales between 1922 and 1927, and all four of their children —
  Gordon 1926 at Andover, Joan 1928, Shirley Joan 1932 and Diana 1935, the
  last three at Woolwich — carry Smith as the maternal surname. The earlier
  doubt here was too cautious.

**Answered by parish registers and censuses, December 2026**

- **The Schild and Baxter chart holds up.** The 1821 Romsey, 1825 Farnborough
  and 1850 Kennington marriages are all in the registers. Edwin Schild really
  did marry at about 19 a wife some eight years older; an earlier note here
  called that a misreading, and it was wrong. Mabel Smith's 1911 household
  includes her grandmother Emma Crozier, born Clapham, who is Emma Jane Schild.
- **Walter Rudd's father was Alfred Rudd**, named at Walter's 1875 marriage and
  living with him in 1901.
- **William Chapman and Edith Rudd were first cousins once removed.** Edith's
  grandmother Mary Ann Chapman was the sister of William's father Robert. An
  older theory had Walter Rudd as Edward Rudd's son; that part was wrong.
- **Edward Rudd's wife was Maria Brewer**, not Reeve, baptised at Heckingham.
- **Isaac John Rust Page was born about 1863**, not 1853, by four censuses.
- **Sarah Coe was baptised in 1853**, not born in 1858.
- **Alfred Rudd's mother was not Elizabeth Lincoln**, as contributed trees say.
  She was born about 1813, too late for his 1830 baptism.

**Still open**

- **Sydney Augustine Bramble's own parents.** The handwritten chart traces
  his wife's ancestry, not his. His 1903 registration carries no maternal
  surname, so the index cannot reach them.
- **His 1959 remarriage at Battle**, in the same quarter Mabel died at Acle,
  is unexplained. It no longer undermines the parentage, but it is odd.
- **Who married Sophia Gibbard?** The chart says James Smith, born 1820. The
  1861 and 1871 censuses give her husband as Samuel Smith, born about 1833.
  Their marriage entry would decide it.
- **Edward Rudd's father.** His baptism says Thomas; his 1848 marriage entry
  says Charles. Thomas is used, and the conflict is on the profile.
- **Anne Hudson's age and parents.** The chart says born 1801; the 1841 census
  says about 1813. Edmund Hudson and Hannah Constable are only a lead.
- **Two fathers with the wrong surname.** Eliza Allen's father is entered as
  John S[M_]ithen and Mary Ann Vout's as Charles Utting. Neither is explained.
- **Richard Theobald's first wife.** He was a widower by 1861.
- **William Hawkes** has not been found in any census, and the Hawkes and
  Mann ancestors above the 1821 Romsey marriage still rest on the chart alone.
- **The Baxter line has a gap the dates cannot support.** Simon Baxter born
  1657 and Captain Simon Baxter born 1730 are drawn as father and son, which
  is seventy-three years. A generation is probably missing, or a date misread.
  Francis Baxter, reportedly born 1628, is reached through that step.
- **One reading on the handwritten chart is certainly wrong**: Abigail Mann,
  with dates giving her 122 years. She is left out.

## A note on living people

Living relatives outside the direct line are held in `W` in `data.json`, the
Tree tab's collapsible "Wider family". **They have a name and a relationship,
and nothing else**: no birth dates, places, jobs or marriages. The 2009 Creasy
descendant tree has those details for roughly a hundred living people, and they
have deliberately not been loaded. Please keep that line: a published tree with
full birth dates and mothers' maiden names for living people is an identity
verification risk, and it is not the contributors' information to publish.
