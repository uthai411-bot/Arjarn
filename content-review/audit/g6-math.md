# g6-math: non-lecture audit (report only)

All practice / check / levels questions (about 1,000) were scanned for words that point at a table, graph, picture, figure or "the following" without a `table` / `figure` field. No real defect found: every flagged stem carries its numbers and shapes in words (maps, plans, houses, tents, kites, lines through points). Lessons use `figure` blocks for the dot plot, net, scatter graph and Venn diagram.

Defects (story lines that point at a graph the child never sees):

- t33 story.hook[0] (Mali): "Look at this scatter graph: on hot days we sell more ice lollies." No `show`/picture; the child sees no graph. Fix: reword to "On hot days we sell more ice lollies, and the dots on our notebook graph rise together." or give the line a `show` table (temperature vs lollies).
- t33 story.ending[0] (Mali): "Reading up from 30 degrees to the line gives about 50 lollies. But 50 degrees is far outside our data..." refers to a graph line and "our data" that are not shown. Fix: state the numbers ("The line says about 50 lollies at 30 degrees, but our data only reach 35 degrees") or add a `show` table.
- t33 story.ending[1] / episode[18]: "The dots rise together..." / "What does the graph tell us...?" Same reason; low priority once hook[0] gives the data.

Minor (narration only, words carry the info, low priority):
- t26 episode[2]: "Look at the corner. It says: scale 1 to 50 000." Fine because the scale is spoken; no map is shown.
- t11 episode[6]: "Look at them, Kaew. Some look much wider." Refers to angles the child cannot see; the earlier lines give 40 degrees.
