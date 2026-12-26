# How to work on a task

The 20 agent tasks are listed in [ISSUES.md](ISSUES.md). Each task is also a GitHub issue on this repo, named `Task N: ...`. GitHub's own issue number is different, so go by the Task number.

1. **Fork** this repo on GitHub, then clone your fork.
2. **Sync your fork** before every new task (the **Sync fork** button on GitHub), so you start from the latest class code.
3. Make a branch for the task, using its number: `git checkout -b task-8`
4. Do the work, then run the checks:
   ```bash
   npm run 5-test                        # checks every tool + the agent loop (no model needed)
   npm run 5 -- "your test question"     # asks the real agent (needs your .env, see README.md)
   ```
   💡 An agent makes several model calls per question. On the free OpenRouter model (50 requests a day), use `npm run 5-test` while you code, and the real agent only to check your work. Or use Ollama.
5. Push, and open a Pull Request **inside your own fork** (`task-8` → your `main`).
6. On the task's issue page in the **main repo**, comment: `Done: <link to your PR>`.
7. Read a few other students' solutions in the same thread. That's how you learn the most.

> ⚠️ Never write `Closes #...` in your PR. Issues stay open for the whole class.
