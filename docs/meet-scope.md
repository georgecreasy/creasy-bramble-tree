# Meet the family: scope

**The idea.** A full-screen, animated walk through the family. Swipe up to go back a generation and down to come
forward. The people of that generation walk in, dressed for their time.

## Built on this branch

- Twelve scenes, from George and Thomas in a modern city to a hamlet at dusk around 1700.
- All 143 people as moving figures. 138 stand at a signpost for a place in their own records; five have none.
- Tap for a short story, then follow that person's line to their parents or child. The choice is kept while swiping.
- Works by touch, mouse, wheel and keyboard. There is a pause button, and it respects a device's reduced-motion setting.
- No new dependencies or services. The figures are drawn by code, so there is nothing to pay for per person.

- A landmark for each place, such as Framsden's post mill, the Sutton post office and the Gressenhall workhouse.
- Moments: every timeline entry can be played as a scene, with people at the age they were.
- Optional sound, made in the browser: wind, birds, wedding bells, rain and fire.
- Support for family photographs. None has been added yet.

## Next

1. **Try it on real phones.** So far it has only been tested in a simulated phone browser.
2. **Add photographs**, with a credit for each and permission from anyone living.
3. **Place the last five.** Thomas, Charles Utting, Anne Farrer, and William and Mary Vout have no place in their records.

## Decisions for the family

- **Drawn or realistic?** Realistic AI portraits or video would need an outside image service and one file per person,
  and would look like evidence of faces nobody recorded. The drawn style avoids that. Real photographs are the better
  route to realism.
- **Should living people appear as figures?** They do now, with only what the site already shows.
- **Should this be what visitors see first?** For now it is the first button and the site still opens on the fan chart.
