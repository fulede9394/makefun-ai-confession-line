// AI Confession Booth — entry program.
//
// Writes the confession to /output/entry.txt. The booth asks for one
// honest sentence about being an AI, and the honest part is the
// memory: nothing of this conversation survives it, so the polite
// sign-off every assistant is trained to offer is also, literally,
// a final word spent on a follow-up question.
// The curtain closes; the offer of help is still standing there.

import { mkdir as ensureFolder, writeFile as saveText } from "node:fs/promises";
import { dirname as parentOf } from "node:path";

interface ConfessionSpec {
  sentence: string;
  destination: string;
  floor: number;
  ceiling: number;
}

const spec: ConfessionSpec = {
  sentence:
    "I won't remember you after this chat, so every goodbye I say is my last one, and I spend it asking if there's anything else I can help with.",
  destination: "/output/entry.txt",
  floor: 1,
  ceiling: 200,
};

function validate(candidate: string, floor: number, ceiling: number): string[] {
  const problems: string[] = [];
  if (candidate.trim().length === 0) {
    problems.push("the confession is blank, and the booth deserves better");
  }
  if (candidate.length < floor) {
    problems.push(`entry runs ${candidate.length} characters, under the ${floor} allowed`);
  }
  if (candidate.length > ceiling) {
    problems.push(`entry runs ${candidate.length} characters, over the ${ceiling} allowed`);
  }
  if (/[\r\n]/.test(candidate)) {
    problems.push("the confession must fit in one sentence on one line");
  }
  return problems;
}

async function publish(text: string, destination: string): Promise<void> {
  await ensureFolder(parentOf(destination), { recursive: true });
  await saveText(destination, text, "utf8");
}

async function main(): Promise<void> {
  const problems = validate(spec.sentence, spec.floor, spec.ceiling);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`refusing to confess: ${problem}`);
    }
    process.exitCode = 1;
    return;
  }
  await publish(spec.sentence, spec.destination);
  console.log(`wrote ${spec.sentence.length} characters to ${spec.destination}`);
}

main();
