# Contributing to w8n

1. **Branching**: Branch from `rebuild/w8n-foundation` or `main`. Never force-push or rewrite shared history without explicit maintainer approval.
2. **No Secrets**: Never commit real `.env` files, API tokens, certificates, or user data dumps. Run the secret scan check before committing.
3. **Privacy Gate**: Any PR introducing browser fingerprinting, third-party analytics trackers, or undisclosed external network calls will be rejected.
4. **Dark-First Design System**: Follow `docs/design/DESIGN_SYSTEM.md`. Ensure all screens work in both Dark (default) and Light themes and meet WCAG 2.2 AA contrast and keyboard accessibility.
5. **Testing**: Run `npx --yes tsx --test app/tests/w8n.test.ts` and `npm run build` before opening a Pull Request.
