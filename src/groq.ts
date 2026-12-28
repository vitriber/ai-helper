import Groq from "groq-sdk";
import { createInterface } from "node:readline/promises";

type Message = Groq.Chat.Completions.ChatCompletionMessageParam;

const client = new Groq();

const SYSTEM_PROMPT = `Você é um professor de programação.
Responda em português, em no máximo 3 frases.
Se não souber algo, diga que não sabe.`;

const historic: Message[] = [];

async function ask(text: string): Promise<string> {
  const question: Message = { role: "user", content: text };

  const answer = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...historic,
      question,
    ],
  });

  const content = answer.choices[0]?.message.content ?? "";

  historic.push(question, { role: "assistant", content: content });
  return content;
}

const terminal = createInterface({ input: process.stdin, output: process.stdout });

while (true) {
  const text = (await terminal.question("\nVocê: ")).trim();
  if (text === "sair") break;
  if (!text) continue;

  try {
    console.log("\nIA:", await ask(text));
  } catch (erro) {
    console.error("Erro:", erro instanceof Error ? erro.message : erro);
  }
}

terminal.close();