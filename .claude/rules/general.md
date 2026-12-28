# Working agreements

<!-- No `paths` frontmatter: this rule loads at the start of every session. Keep it short. -->

- Read the code around a change first, and match its style over personal preference.
- Keep the diff to what was asked. Report unrelated problems instead of fixing them.
- Before adding a dependency, check that the platform or an existing one cannot do the job. Name the
  new dependency and the reason in your summary.
- Fix the cause of a failing check. Never delete a test, loosen a type, or add an ignore comment to
  get past one without saying so.
- Delete replaced code. Do not leave it commented out or keep unused compatibility paths.
- Write commit subjects in the imperative, at most 72 characters: `Add item detail endpoint`.
- Finish by saying what changed, what you ran, and what you could not verify.
