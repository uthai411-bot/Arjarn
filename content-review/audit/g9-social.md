# g9-social: non-lecture audit

Checked in public/school/g9-social.json: episode, story (hook/ending), watch (none exist), teach (unused: all topics have a lecture), lesson blocks, practice, check, levels[].practice (stems, options, table/figure fields). Questions carry no hidden pointers; lesson blocks are clean.

Defects (1):

1. t11 episode[13], episode[17], episode[18]
   - Quotes: "Lingo sees the 15% band on the chart." / "On this chart, each rate covers a band of income." / "There's a 0% row at the top."
   - Problem: the lines refer to a tax chart with bands and a 0% row, but no episode line has a `show`, so the child sees no chart. Lines 17-18 are the key reasoning (only part of the income is taxed at each rate), and the child cannot follow them.
   - Fix: add `show` with the band table (Net income per year (baht) / Rate on this part: 0-150,000 0%; 150,001-300,000 5%; 300,001-500,000 10%; 500,001-750,000 15%; above 750,000 higher, up to 35%) to episode[12] or [13], so it stays up through [18].

Minor doubt, not counted: t01 episode[2] "routes ... on the map" and t02 episode[15] "three files labelled 1855, 1893 and 1909" mention scenery with no picture, but the words carry all the information.
