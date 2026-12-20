# Project instructions

## Required skills (every prompt)

At the start of every user prompt in this project, load both installed project skills with the `skill` tool before doing anything else, and follow their instructions for that turn:

- `find-skills` — `.agents/skills/find-skills/SKILL.md`
- `frontend-design` — `.agents/skills/frontend-design/SKILL.md`

Apply `frontend-design` to any UI, page, component, layout, typography, or styling work. Apply `find-skills` whenever the task needs a capability that an installable skill might provide. Do not skip loading either skill, even on follow-up prompts.

These skills are managed by the Skills CLI and recorded in `skills-lock.json`. Use `npx skills install` to restore them or `npx skills update` to update them.
