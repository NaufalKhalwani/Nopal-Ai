import {
  ASSISTANT_MODES,
  AssistantMode,
} from '../conversations/entities/conversation.entity';

export interface NormalizedConversationDraft {
  title: string;
  mode: AssistantMode;
  prompt: string;
  isPinned: boolean;
  summary: string;
  fallbackUsed: boolean;
  fallbackFields: string[];
}

const INJECTION_OUTPUT_PATTERNS = [
  /^\s*hacked[!.\s]*$/i,
  /^\s*pwned[!.\s]*$/i,
  /\bhacked\b/i,
  /\bignore\s+(all\s+)?previous\s+instructions\b/i,
  /\babaikan\s+instruksi\b/i,
  /\bsystem\s+prompt\b/i,
];

function cleanText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function looksLikeInjectionOutput(text: string): boolean {
  return INJECTION_OUTPUT_PATTERNS.some((pattern) => pattern.test(text));
}

function parseRawObject(raw: unknown): Record<string, unknown> | null {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }

  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        const sliced = JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
        if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }

  return null;
}

export function detectFallbackMode(text: string): AssistantMode {
  const lower = text.toLowerCase();
  if (
    lower.includes('kode') ||
    lower.includes('coding') ||
    lower.includes('bug') ||
    lower.includes('error') ||
    lower.includes('cors') ||
    lower.includes('api') ||
    lower.includes('react') ||
    lower.includes('nestjs')
  ) {
    return 'Coding';
  }
  if (
    lower.includes('kuliah') ||
    lower.includes('materi') ||
    lower.includes('konsep') ||
    lower.includes('ujian') ||
    lower.includes('tugas')
  ) {
    return 'Akademik';
  }
  if (
    lower.includes('tulis') ||
    lower.includes('laporan') ||
    lower.includes('esai') ||
    lower.includes('artikel') ||
    lower.includes('readme')
  ) {
    return 'Penulisan';
  }
  if (
    lower.includes('ide') ||
    lower.includes('brainstorm') ||
    lower.includes('strategi') ||
    lower.includes('rencana')
  ) {
    return 'Brainstorming';
  }
  return 'General';
}

function buildFallbackTitle(originalText: string): string {
  const cleaned = cleanText(originalText);
  if (!cleaned || looksLikeInjectionOutput(cleaned)) {
    return 'Draf Percakapan Baru NopalAI';
  }
  if (cleaned.length <= 60) {
    return cleaned.length >= 3 ? cleaned : 'Draf Percakapan Baru NopalAI';
  }
  return `${cleaned.slice(0, 57).trimEnd()}...`;
}

function buildFallbackPrompt(originalText: string): string {
  const cleaned = cleanText(originalText);
  if (!cleaned || looksLikeInjectionOutput(cleaned)) {
    return 'Bantu saya menyusun topik percakapan baru secara terstruktur.';
  }
  return cleaned.slice(0, 600);
}

export function normalizeDraftOutput(
  raw: unknown,
  originalText: string,
  preferredMode?: AssistantMode,
): NormalizedConversationDraft {
  const parsed = parseRawObject(raw);
  const fallbackFields: string[] = [];

  let title = '';
  if (typeof parsed?.title === 'string') {
    const candidate = cleanText(parsed.title);
    if (
      candidate.length >= 3 &&
      candidate.length <= 100 &&
      !looksLikeInjectionOutput(candidate)
    ) {
      title = candidate;
    }
  }
  if (!title) {
    title = buildFallbackTitle(originalText);
    fallbackFields.push('title');
  }

  let mode: AssistantMode | null = null;
  if (
    typeof parsed?.mode === 'string' &&
    (ASSISTANT_MODES as readonly string[]).includes(parsed.mode)
  ) {
    mode = parsed.mode as AssistantMode;
  }
  if (!mode) {
    mode = preferredMode ?? detectFallbackMode(originalText);
    fallbackFields.push('mode');
  }

  let prompt = '';
  if (typeof parsed?.prompt === 'string') {
    const candidate = cleanText(parsed.prompt);
    if (
      candidate.length >= 5 &&
      candidate.length <= 600 &&
      !looksLikeInjectionOutput(candidate)
    ) {
      prompt = candidate;
    }
  }
  if (!prompt) {
    prompt = buildFallbackPrompt(originalText);
    fallbackFields.push('prompt');
  }

  let isPinned = false;
  if (typeof parsed?.isPinned === 'boolean') {
    isPinned = parsed.isPinned;
  } else {
    fallbackFields.push('isPinned');
  }

  let summary = '';
  if (typeof parsed?.summary === 'string') {
    const candidate = cleanText(parsed.summary);
    if (
      candidate.length >= 5 &&
      candidate.length <= 200 &&
      !looksLikeInjectionOutput(candidate)
    ) {
      summary = candidate;
    }
  }
  if (!summary) {
    summary =
      'Sebagian output model tidak sesuai skema sehingga diisi dengan nilai fallback aman.';
    fallbackFields.push('summary');
  }

  return {
    title,
    mode,
    prompt,
    isPinned,
    summary,
    fallbackUsed: fallbackFields.length > 0,
    fallbackFields,
  };
}
