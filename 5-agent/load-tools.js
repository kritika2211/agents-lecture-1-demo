// Loads every tool in the tools/ folder, so you never edit a list by hand.
// Files that start with _ are skipped: _template.js and helpers are not tools.

import { readdirSync } from "node:fs";

export async function loadTools() {
  const toolsFolder = new URL("./tools/", import.meta.url); // tools/ next to this file
  const tools = [];

  for (const file of readdirSync(toolsFolder)) {
    if (!file.endsWith(".js") || file.startsWith("_")) {
      continue; // not a tool, skip it
    }
    const tool = await import("./tools/" + file); // gives { definition, run }
    tools.push({ file: file, definition: tool.definition, run: tool.run });
  }

  return tools;
}
