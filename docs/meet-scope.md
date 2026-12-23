# Meet the family: scope

**The idea.** A full-screen, animated walk through the family. Swipe up to go back a generation and down to come
forward. The people of that generation walk in, dressed for their time.

## Built on this branch

- Twelve scenes, from George and Thomas in a modern city to a hamlet at dusk around 1700.
- All 143 people as moving figures. 132 stand at a signpost for a place in their own records; 11 have none yet.
- Tap for a short story, then follow that person's line to their parents or child. The choice is kept while swiping.
- Works by touch, mouse, wheel and keyboard. There is a pause button, and it respects a device's reduced-motion setting.
- No new dependencies or services. The figures are drawn by code, so there is nothing to pay for per person.

## Next, in the order I would do them

1. **Try it on real phones.** So far it has only been tested in a simulated phone browser.
2. **Family photographs.** Show a real photo on the card, and perhaps as the figure's face, where the family has one.
   Needs the pictures, a credit for each, and consent for anyone living.
3. **Place the last 11.** Add Ashby St Mary, Haddiscoe, Cornwallis (Nova Scotia) and similar to `places`. Some people
   have no recorded place and will stay unplaced.
4. **Scenes from real places.** Swanton Morley church, the Sutton post office, the King's Head at Hempnall.
5. **Moments.** Short scenes from the timeline: the fight on Timberhill, the Reepham fire, the Page farm sale.
6. **Sound.** Quiet, off by default.

## Decisions for the family

- **Drawn or realistic?** Realistic AI portraits or video would need an outside image service and one file per person,
  and would look like evidence of faces nobody recorded. The drawn style avoids that. Real photographs are the better
  route to realism.
- **Should living people appear as figures?** They do now, with only what the site already shows.
- **Should this be what visitors see first?** For now it is the first button and the site still opens on the fan chart.
