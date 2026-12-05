# Build and test a multi-tier application with GitHub Copilot

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey Pooja-K26!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/Pooja-K26/mywork/issues/1)

## Codespace + Copilot workflow

1. Create a codespace for this repository:
   - Web: **Code** → **Codespaces** → **Create codespace on main**
   - CLI: `gh codespace create --repo Pooja-K26/mywork --branch main`
2. Open VS Code in the codespace and sign in to GitHub.
3. Confirm Copilot is enabled (the devcontainer already installs `github.copilot` and enables Agent Mode with `chat.agent.enabled: true`).
4. Use Copilot Agent Mode in `octofit-tracker/backend/src` and `octofit-tracker/frontend/src` to iterate on:
   - Fitness tracking (`/api/activities`)
   - Team leaderboard (`/api/leaderboard`)
   - User profiles (`/api/profiles`)
   - Workout suggestions (`/api/workouts/suggestions/:userEmail`)
5. Validate generated/refined code:
   - `npm run test:data --prefix octofit-tracker/backend`
   - `npm run test:api --prefix octofit-tracker/backend`
   - `npm test --prefix octofit-tracker/frontend`
   - `npm run build --prefix octofit-tracker/backend`
   - `npm run build --prefix octofit-tracker/frontend`

