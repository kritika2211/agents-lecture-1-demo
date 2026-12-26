# Agents, Lecture 1: demo code

Plain JavaScript on Node. Nothing to install with npm.

> **Want to solve an issue?** Do parts 1 and 2 below first (get the code, choose a model),
> then jump to [part 4: Build your own agent](#4-build-your-own-agent).

## 1. Get the code

Check Node first: `node --version` should print v20.6 or newer. Then:

```bash
git clone https://github.com/nalinabrol/agents-lecture-1-demo.git
cd agents-lecture-1-demo
```

## 2. Choose where the model runs

Pick **one**. The code is the same for both. Only the settings in `.env` change.

| | OpenRouter | Ollama |
|---|---|---|
| The model runs on | a server on the internet | your own laptop |
| You need | an account and internet | about 5 GB of free disk space |
| Default model | `google/gemma-4-31b-it:free` | `qwen3:8b` |
| Limit | 20 requests a minute, 50 a day | the speed and memory of your laptop |

Not sure? Start with OpenRouter.

### Option A: OpenRouter

1. Sign up at https://openrouter.ai and create a key at https://openrouter.ai/keys
2. Copy the settings file:
   ```bash
   cp .env.openrouter.example .env
   ```
3. Open `.env` and paste your key after `LLM_API_KEY=`.

The default model is free. Do not send private information to free models: some
providers may store it.

### Option B: Ollama

1. Install Ollama from https://ollama.com/download and open it.
2. Download an open source model. You do this once, and it is about 5 GB:
   ```bash
   ollama pull qwen3:8b
   ```
3. Check that the model is there. You should see `qwen3:8b` in the list:
   ```bash
   ollama list
   ```
4. Copy the settings file. There is no key to add:
   ```bash
   cp .env.ollama.example .env
   ```

**Is your laptop slow or low on memory?** Use a smaller model: run
`ollama pull qwen2.5:3b`, then change the last line of `.env` to
`LLM_MODEL=qwen2.5:3b`.

**To switch later**, copy the other settings file to `.env`. This replaces your
`.env`, so save your OpenRouter key somewhere safe first.

`.env` is in `.gitignore`. Never commit it or show it to anyone.

## 3. Run the demos

| Demo | Command | What it shows |
|---|---|---|
| 1 | `npm run 1` | One LLM call and its raw reply |
| 2 | `npm run 2` | The model forgets; resending the list fixes it |
| 3 | `npm run 3` | One question, three system prompts |
| 4 | `npm run 4` | One tool call in four steps. Press Enter to move on |

Read the files in order: each one adds one new idea, and ends with something to try.
Running all four once uses 10 requests.

`llm.js` is demo 1 inside a function, so demos 2 to 4 can reuse it. `pause.js` only
waits for the Enter key; you can skip it.

## 4. Build your own agent

Demo 4 makes one tool call. In 20 small tasks you turn it into a real agent that loops,
uses many tools, recovers from mistakes and remembers the chat.

| Where | What is there |
|---|---|
| [Issues](https://github.com/nalinabrol/agents-lecture-1-demo/issues) | One issue per task, named `Task N: ...`. Pick one, and post your solution there |
| [ISSUES.md](ISSUES.md) | All 20 tasks on one page, and how the agent code is organised |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to work on a task: fork, branch, run the checks, open a PR, comment `Done:` |
| [`5-agent/`](5-agent) | The starter code you change |

Which tasks to do:

| Part | Tasks | What | How many |
|---|---|---|---|
| A | 1–7 | Agent concepts: the loop, errors, system prompt, chat | **All 7** |
| B | 8–16 | Tools with no API key | **Pick any 3** |
| C | 17–20 | Tools that call real APIs | **Pick any 2** |

Each issue has a `Part A`, `Part B` or `Part C` label. Click one on the issues page to see only that part.

| Command | What it does |
|---|---|
| `npm run 5-test` | Checks your tools and the agent loop. Needs no model and no `.env` |
| `npm run 5 -- "What is 347 times 89?"` | Asks the real agent, using the model in your `.env` |

Each question to the agent uses several requests. On the free OpenRouter model, use
`npm run 5-test` while you code, and the real agent only to check your work.

## If something goes wrong

| You see | Do this |
|---|---|
| `.env: not found` | Copy a settings file to `.env` (part 2), and check you are in the right folder |
| Status 401 | OpenRouter: the key is wrong or missing in `.env` |
| Status 429 | OpenRouter: too many requests. Wait a minute. If you have used all 50 for today, wait until tomorrow or use Ollama |
| Status 404 | OpenRouter: the model was removed, so pick another from https://openrouter.ai/models. Ollama: run `ollama pull` with the model name in `.env` |
| `fetch failed` | OpenRouter: check your internet. Ollama: open the Ollama app |
| Demo 4 says the model did not ask for the tool | Run it again |
| Demo 4 stops with `ENOENT` | The model asked for a folder that does not exist. Run it again |
| `npm run 5-test` fails before you change anything | That is expected: each `Task N` test passes once you finish that task |
| `npm run 5` prints `null` | The model wanted a second tool call. Task 1 fixes this |
| A test says your tool is not in the list | Import it in `5-agent/load-tools.js` and add it to `tools` |

No model available? `sample-output/` shows what each demo prints. Your wording will
differ, because it was recorded with another model.

Limits and models checked in December 2026.
