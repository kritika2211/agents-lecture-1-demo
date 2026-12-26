// A ready-made tool. Copy _template.js to make your own.

// Half 1: the menu card. This is the only part the model sees.
export const definition = {
  type: "function",
  function: {
    name: "calculator",
    description:
      "Do exact arithmetic on two numbers. Use it for any math instead of working it out yourself.",
    parameters: {
      type: "object",
      properties: {
        a: { type: "number", description: "The first number" },
        b: { type: "number", description: "The second number" },
        operation: {
          type: "string",
          enum: ["add", "subtract", "multiply", "divide"],
          description: "What to do with the two numbers",
        },
      },
      required: ["a", "b", "operation"],
    },
  },
};

// Half 2: the code our program runs. It always gives back a string.
export function run(input) {
  const a = input.a;
  const b = input.b;

  // The model chose these values, so check them.
  if (typeof a !== "number" || typeof b !== "number") {
    return "Error: a and b must both be numbers.";
  }

  if (input.operation === "add") return String(a + b);
  if (input.operation === "subtract") return String(a - b);
  if (input.operation === "multiply") return String(a * b);
  if (input.operation === "divide") {
    if (b === 0) return "Error: cannot divide by zero.";
    return String(a / b);
  }
  return 'Error: operation must be "add", "subtract", "multiply" or "divide".';
}
