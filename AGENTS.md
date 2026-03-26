# WorldRank agent instructions

## Project overview
WorldRank is a web quiz game based on an interactive world map.
Users choose a country, complete Easy / Medium / Hard MCQ quizzes, improve scores, validate countries, and climb rankings.

## Product rules
- Each country has 3 quizzes: Easy, Medium, Hard
- Each quiz contains 10 MCQ questions
- Medium unlocks after Easy
- Hard unlocks after Medium
- A country is validated only when Hard is completed
- Easy correct answer = 1 point
- Medium correct answer = 2 points
- Hard correct answer = 3 points
- Keep only the best score per difficulty
- Country total score = best easy + best medium + best hard
- A user appears in the official country ranking only if Hard is completed
- Global ranking = sum of best country scores

## Technical preferences
- Frontend first
- Do not add backend unless explicitly requested
- Prefer React + Vite
- Prefer Tailwind CSS
- Prefer simple reusable components
- Prefer mock JSON data first
- Use localStorage for MVP persistence
- Avoid overengineering
- Avoid unnecessary dependencies
- Keep code readable and maintainable

## Workflow preferences
- Work in small steps
- After each task, verify the app still runs
- Do not rewrite unrelated files
- When making non-trivial changes, summarize:
  - files changed
  - logic added
  - anything I should review manually

## UI preferences
- Clean, modern, game-like UI
- Good spacing and clear hierarchy
- Responsive by default
- Consistent visual states for:
  - locked
  - unlocked
  - completed
  - validated

## If blocked
- Choose the simplest robust solution
- Prefer a working MVP over a perfect architecture