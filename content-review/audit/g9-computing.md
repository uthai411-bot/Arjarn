# Audit g9-computing (non-lecture parts)

Checked: episode, story.hook/ending, lesson blocks, practice, check for t01-t14. There is no `watch` and no `levels` in this course. All questions carry their own data (code and data tables are in the `stem` or `table`), so no defects were found in practice/check/lesson.

The class episode board is NOT sticky (only lectures are). A line sees only its own `show`. So an episode line that talks about something shown 1+ lines earlier has a blank board. Fix for all items below: add the same `show` to the listed lines (or reword so the line carries the content).

| Topic | Location | Quote | Problem / fix |
|---|---|---|---|
| t02 | episode[12], [13], [23] | "The sensor sent these bits: 11101110" / "Easy. 128 plus 64 plus 32 ..." | Bits never appear on screen (only "FREEZER TEMP: 238 °C" at [6]). Add show big `11101110` to [12] (and [23]). |
| t05 | episode[8], [15], [16] | "I'll read it out. 'Of River Bridge close the at 6 PM.'" / "There are little numbers in brackets. Three, one, four." | The packet list is shown only at [7]. Repeat that show on [8], [15], [16]. |
| t06 | episode[15], [18], [21] | "there are forty bits in that table!" / "The sender added that last row" | The parity table is shown only at [7]. Repeat it on [15] and [18]. |
| t06 | story.ending[0]-[2] | "Count the 1s in each row. Byte 2 has three" / "Column 4 has an odd number of 1s!" | Ending talks about rows and columns of the block with nothing shown. Add the table (as episode[7]) as show on ending[0]. |
| t10 | episode[15], [16], [21] | "It looks right to me. Input the reading, check if it's over 100, add one." | Pseudocode is shown only at [14]. Repeat show on [15] and [16]. |
| t10 | story.ending[0] | "Our trace table shows it: Count goes back to 0 ..." | No trace table is ever shown. Add a small trace table (Hour, Reading, Count) as show. |
| t13 | episode[17]-[20] | "It loops through the notes and writes each one." / "Open, write, close. Three times!" | Code shown only at [16]. Repeat show on [17] and [18]. |
| t13 | story.ending[0] | "Look at the mode: "w". Every time the file opens in write mode..." | Code not on screen. Show the saving code (episode[16]). |
| t14 | episode[11], [15] | "Patch can see bigger numbers than three in that table." / "look at the Open field" | SHELTERS table shown only at [6]. Repeat it on [11] and [15]. |
| t14 | story.hook[1], story.ending[3] | "one North shelter is closed tonight" / "40 beds at H1 and 15 at H3" | Needs the SHELTERS table on screen to follow (numbers are only in the words). Low severity. |

Lower doubt (not counted): t07 episode[13]-[14] refer to "the log" shown at [12]; the words repeat the content, so understandable.
