// Turns a chat into a Markdown file the student can keep with their notes.

export interface ExportSource {
  filename: string;
  score: number;
  text?: string;
}

export interface ExportMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: ExportSource[];
}

/** One-line quote of a passage: collapsed whitespace, cut at `max` characters. */
function excerpt(text: string, max = 200): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}...` : flat;
}

export function conversationToMarkdown(messages: ExportMessage[], when: Date = new Date()): string {
  const lines: string[] = [`# MBA Copilot conversation`, '', `_Saved ${when.toISOString().slice(0, 10)}_`, ''];
  for (const msg of messages) {
    lines.push(msg.role === 'user' ? '## You' : '## Copilot', '', msg.content.trim(), '');
    if (msg.sources && msg.sources.length > 0) {
      lines.push('**Sources used**', '');
      for (const s of msg.sources) {
        const quote = s.text ? ` — "${excerpt(s.text)}"` : '';
        lines.push(`- ${s.filename} (${Math.round(s.score * 100)}% match)${quote}`);
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}

/** File name like `mba-copilot-2026-12-17.md`. */
export function exportFilename(when: Date = new Date()): string {
  return `mba-copilot-${when.toISOString().slice(0, 10)}.md`;
}

/** The message the "Quiz me" button sends: it runs through normal retrieval, so the
 * questions come from the ticked documents and cite them. */
export const QUIZ_PROMPT = `Quiz me on my documents. Write 5 questions that test the most important ideas in the excerpts: 3 multiple choice (options A-D) and 2 short answer. Number them. Don't show the answers yet. After the questions, add a line "Reply with your answers (e.g. 1A, 2C ...) and I'll grade them." When I reply with answers, grade each one, give the correct answer and cite the document it comes from.`;
