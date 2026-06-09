# Architecture Note

## Priorities

1. **Minimal working product** - Scoped to core features only
2. **SQLite for persistence** - Simple, no external dependencies
3. **Single-file frontend** - Easy to understand and deploy
4. **Seeded auth** - Avoided complex auth for timebox

## Tradeoffs

- Used `contenteditable` instead of rich editor library (faster, lighter)
- Single seeded user (1) instead of full auth system
- No real-time collaboration (too complex for 30 min)
- Basic file upload (text only)

## Tech Stack

- Frontend: HTML/CSS/JavaScript
- Backend: Express.js
- Database: SQLite3
- Testing: Jest