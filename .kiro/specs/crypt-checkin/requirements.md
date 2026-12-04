# Requirements

Written in EARS style. "The desk" means the Crypt Check-in app.

## R1 Guest list
1. When the organizer selects a CSV file with a `name` column, the desk shall load every row that has a name as a buried guest.
2. When the organizer presses "Load demo guests", the desk shall load 30 fictional guests.
3. If the CSV is empty, has no `name` column, or has no rows, then the desk shall show a ghost message that says what to fix and shall keep the current list.
4. The desk shall keep the list and check-in state in the browser, so a reload does not lose them.

## R2 Search
1. While the organizer types, the desk shall filter guests by name or email, ignoring case.
2. When the organizer presses `/` outside an input, the desk shall focus the search box.
3. When the organizer presses Enter and exactly one guest matches, the desk shall check that guest in.
4. If Enter is pressed with no match, then the desk shall say nobody by that name is buried and suggest a next step.
5. If Enter is pressed with several matches, then the desk shall ask for more letters.

## R3 Check-in
1. When a buried guest is raised, the desk shall record the time, play the coffin animation and mark the guest risen.
2. If the guest is already risen, then the desk shall say when they rose and point to Undo.
3. When the organizer presses Undo, the desk shall mark the guest buried again.
4. Where the user prefers reduced motion, the desk shall show the end state without animation.

## R4 Graveyard and counter
1. The desk shall show risen count, buried count and percent risen at all times.
2. The desk shall show one tombstone per guest, and a ghost for each risen guest.

## R5 Export
1. When the organizer presses "Export attendance CSV", the desk shall download `attendance.csv` with columns name, email, ticket, status, risen_at.

## R6 Agent access
1. The repo shall include an MCP server tool `who_is_still_buried` that reads the exported CSV and lists guests with status `buried`.

## R7 Accessibility
1. The desk shall be usable by keyboard only, with visible focus, labelled inputs and a live region for messages.
2. The desk shall work at 360px width.
