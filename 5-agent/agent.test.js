// AUTOMATIC CHECKS.   npm run 5-test
// No real model needed: a fake model gives back replies we wrote in advance.
// Each "Task N" test fails until you finish that task. That is expected.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { tools } from "./load-tools.js";
import { runAgent } from "./agent-loop.js";

// ---- Helpers to build fake model replies ----

// One tool request, shaped like the ones the real model sends.
function toolCall(id, name, input) {
  return { id: id, type: "function", function: { name: name, arguments: JSON.stringify(input) } };
}

// A reply where the model asks for tools.
function askForTools(toolCalls) {
  return { role: "assistant", content: null, tool_calls: toolCalls };
}

// A reply where the model just answers.
function finalAnswer(text) {
  return { role: "assistant", content: text };
}

// A fake model. Each call gives back the next reply in the list.
// When the list runs out, it keeps giving back the last one.
// model.calls counts how many times it was asked.
function fakeModel(replies) {
  async function model() {
    const reply = replies[Math.min(model.calls, replies.length - 1)];
    model.calls = model.calls + 1;
    return reply;
  }
  model.calls = 0;
  return model;
}

// The tool results that runAgent added to the conversation.
function toolResults(messages) {
  return messages.filter((message) => message.role === "tool");
}

// ---- Every tool in tools/ ----

// Tool files, without the ones that start with _ (the template and helpers).
const toolFiles = readdirSync(new URL("./tools/", import.meta.url)).filter(
  (file) => file.endsWith(".js") && !file.startsWith("_"),
);
const listedNames = tools.map((tool) => tool.definition.function.name);

for (const file of toolFiles) {
  test("tool " + file + ": is in the list in load-tools.js", () => {
    const name = file.replace(".js", "");
    assert.ok(listedNames.includes(name), "import " + file + " in load-tools.js and add it to the list (the tool name must match the file name)");
  });
}

for (const tool of tools) {
  test("tool " + tool.definition.function.name + ": has a definition and a run function", () => {
    assert.equal(tool.definition.type, "function");
    assert.ok(tool.definition.function.description, "write a description");
    assert.equal(typeof tool.run, "function", "export a run function");
  });
}

test("calculator works", () => {
  const calculator = tools.find((tool) => tool.definition.function.name === "calculator");
  assert.equal(calculator.run({ a: 12, b: 8, operation: "multiply" }), "96");
  assert.match(calculator.run({ a: 1, b: 0, operation: "divide" }), /^Error/);
});

// ---- The agent loop ----

test("Task 1: keeps looping until the model answers", async () => {
  const model = fakeModel([
    askForTools([toolCall("1", "calculator", { a: 12, b: 8, operation: "multiply" })]),
    askForTools([toolCall("2", "calculator", { a: 96, b: 50, operation: "add" })]),
    finalAnswer("146"),
  ]);
  const messages = [{ role: "user", content: "(12 x 8) + 50?" }];

  const answer = await runAgent(messages, tools, model);

  assert.equal(answer, "146");
  assert.equal(model.calls, 3);
});

test("Task 1: stops after MAX_STEPS", async () => {
  // This model asks for a tool every time, forever.
  const model = fakeModel([
    askForTools([toolCall("1", "calculator", { a: 1, b: 1, operation: "add" })]),
  ]);
  const messages = [{ role: "user", content: "loop forever" }];

  const answer = await runAgent(messages, tools, model);

  assert.equal(typeof answer, "string", "give back a message when the limit is reached");
  assert.ok(model.calls <= 6, "the model was called " + model.calls + " times");
});

test("Task 2: runs every tool call in one reply", async () => {
  const model = fakeModel([
    askForTools([
      toolCall("a", "calculator", { a: 5, b: 3, operation: "add" }),
      toolCall("b", "calculator", { a: 6, b: 7, operation: "multiply" }),
    ]),
    finalAnswer("8 and 42"),
  ]);
  const messages = [{ role: "user", content: "5+3 and 6*7?" }];

  await runAgent(messages, tools, model);

  const results = toolResults(messages);
  assert.equal(results.length, 2, "one tool result for each tool call");
  assert.equal(results[0].tool_call_id, "a");
  assert.equal(results[0].content, "8");
  assert.equal(results[1].tool_call_id, "b");
  assert.equal(results[1].content, "42");
});

test("Task 3: a tool that doesn't exist gives an error, not a crash", async () => {
  const model = fakeModel([askForTools([toolCall("1", "fly_to_moon", {})]), finalAnswer("Sorry")]);
  const messages = [{ role: "user", content: "Fly me to the moon" }];

  await runAgent(messages, tools, model);

  const result = toolResults(messages)[0].content;
  assert.match(result, /^Error: there is no tool named "fly_to_moon"/);
  assert.match(result, /calculator/, "list the tools that do exist");
});

test("Task 4: broken JSON gives an error, not a crash", async () => {
  const brokenCall = { id: "1", type: "function", function: { name: "calculator", arguments: "{a: 1, b:" } };
  const model = fakeModel([askForTools([brokenCall]), finalAnswer("Sorry")]);
  const messages = [{ role: "user", content: "1+1" }];

  await runAgent(messages, tools, model);

  const result = toolResults(messages)[0].content;
  assert.match(result, /^Error/);
});

test("Task 4: a tool that crashes gives an error, not a crash", async () => {
  const explodingTool = {
    definition: { type: "function", function: { name: "explode", description: "Always fails" } },
    run: () => {
      throw new Error("boom");
    },
  };
  const model = fakeModel([askForTools([toolCall("1", "explode", {})]), finalAnswer("Sorry")]);
  const messages = [{ role: "user", content: "explode" }];

  await runAgent(messages, [explodingTool], model);

  const result = toolResults(messages)[0].content;
  assert.equal(result, 'Error: tool "explode" failed: boom');
});

// ---- Task 15: runs only once tools/read_note.js exists ----

const hasReadNote = existsSync(new URL("./tools/read_note.js", import.meta.url));

test("Task 15: read_note reads notes and refuses everything else", { skip: !hasReadNote }, async () => {
  const readNote = await import("./tools/read_note.js");

  assert.match(await readNote.run({ fileName: "welcome.txt" }), /Welcome/);
  assert.match(await readNote.run({}), /welcome\.txt/, "with no file name, list the notes");

  for (const fileName of ["../../.env", "../agent.js", "/etc/passwd", "notes.md"]) {
    assert.match(await readNote.run({ fileName: fileName }), /^Error/, fileName + " must be refused");
  }
});
