---
name: skill-creator
description: Create, evaluate, and improve lanka-finance-skills Agent Skills using a Sri Lankan finance quality rubric covering source authority, rate verification, CSE endpoint fragility, legal disclaimers, and smoke tests.
---

# lanka-finance-skills Skill Creator

Use this meta-skill when adding or reviewing a new skill in this repository.

## Quality Rubric

Score each skill from 1 to 5 on:

- Trigger clarity in `name` and `description`.
- Official-source preference and source citation requirements.
- Handling of unofficial CSE API fragility.
- Current-rate or current-law verification where applicable.
- Deterministic script or smoke-test path for brittle data retrieval.
- Clear non-advice disclaimer for market, tax, and regulatory outputs.
- Minimal context footprint with references or scripts for details.

Write `SKILL.md` first, then implementation resources, then a smoke command or manual verification note.
