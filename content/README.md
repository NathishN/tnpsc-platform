# Centralized Educational Content Repository (`content/`)

This directory defines the canonical taxonomy and JSON schema for TNPSC Academy educational content.
The backend database (`educational_chapters` and `content_versions`) is the authoritative runtime source served via `/api/v1/content/*`, and chapters authored in this repository can be imported or synced via `backend/app/services/content_service.py`.

## Directory Taxonomy
- `syllabus/` — `group_1/`, `group_2/`, `group_4/`
- `general_tamil/` — `grammar/`, `literature/`, `authors/`, `thirukkural/`
- `general_english/` — `grammar/`, `vocabulary/`, `literature/`
- `general_studies/` — `general_science/`, `geography/`, `history/`, `indian_polity/`, `indian_economy/`, `tamil_nadu_development/`
- `aptitude/` — `mathematics/`, `reasoning/`
- `current_affairs/`
- `previous_year_questions/`
- `schema/` — Canonical JSON Schema (`chapter.schema.json`)

## Content Verification Policy
1. All educational chapters must include source references (e.g., Samacheer Kalvi textbook standard/term or official TNPSC syllabus code).
2. Unverified or AI-generated content (`verification_status != "verified"`) cannot be published automatically; an administrator must explicitly verify it before publication.
3. Every edit increments `current_version` and records an immutable snapshot in `content_versions`.
