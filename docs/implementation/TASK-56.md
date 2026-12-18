# TASK-56: Back to module link in lessons

**Owner request (2026-12-18):** "how do you navigate back once you are in a module/lesson?" then "yes add the back to
module link."

## Problem
Inside a lesson the only always-visible way back is the "System Design" logo; the "Course" link hides under 900px,
the breadcrumb is plain text, and "Back to the course" shows only on the last card of the last lesson. None returns
to the module the learner was in.

## Scope
1. Lesson load returns the lesson's module (number and name).
2. Every lesson page shows a "← Module N · name" link above the title, at every width; pages outside a module show
   "← Course".
3. The home page opens the module named in `#mN` and scrolls it into view (on load and on hash change).
4. Test for the load data; build; browser check at desktop and phone width.
