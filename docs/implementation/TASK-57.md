# TASK-57: Ellipsis on the back-to-module link

Found by the API Design session while applying template change 1 (2026-12-18): `text-overflow: ellipsis` on the
inline-flex link does not apply to its bare text, so a long module name is cut with no "…".

## Scope
Wrap the label in `<span class="bt">` with `min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
update `university/template-changes/01-back-to-module.patch`. Browser check at 375px with a long module name.
