import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';

export const CODE_LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'sql', label: 'SQL' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'html', label: 'HTML / CSS' },
  { id: 'bash', label: 'Bash / Shell' },
  { id: 'plaintext', label: 'Plain Text' },
] as const;

type TokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'keyword'
  | 'function'
  | 'type'
  | 'number'
  | 'decorator'
  | 'operator';

interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  // Python
  'def', 'class', 'return', 'import', 'from', 'as', 'if', 'elif', 'else', 'for', 'while',
  'break', 'continue', 'pass', 'in', 'not', 'and', 'or', 'is', 'lambda', 'with', 'try',
  'except', 'finally', 'raise', 'yield', 'async', 'await', 'global', 'nonlocal', 'del', 'assert',
  // C / C++ / Java / JS / TS
  'void', 'int', 'long', 'short', 'float', 'double', 'char', 'bool', 'boolean', 'byte',
  'unsigned', 'signed', 'const', 'let', 'var', 'function', 'struct', 'union', 'enum', 'typedef',
  'sizeof', 'switch', 'case', 'default', 'do', 'goto', 'extern', 'static', 'inline', 'virtual',
  'override', 'public', 'private', 'protected', 'final', 'abstract', 'interface', 'implements',
  'extends', 'package', 'new', 'delete', 'throw', 'throws', 'catch', 'using', 'namespace',
  'template', 'typename', 'auto', 'export', 'type', 'readonly', 'typeof', 'instanceof', 'of',
  // SQL
  'select', 'from', 'where', 'insert', 'into', 'values', 'update', 'set', 'delete', 'create',
  'alter', 'drop', 'table', 'database', 'view', 'index', 'trigger', 'procedure', 'function',
  'begin', 'end', 'declare', 'cursor', 'fetch', 'open', 'close', 'join', 'inner', 'left',
  'right', 'full', 'outer', 'cross', 'on', 'group', 'order', 'by', 'having', 'limit', 'offset',
  'distinct', 'union', 'all', 'exists', 'between', 'like', 'asc', 'desc', 'primary', 'foreign',
  'key', 'references', 'constraint', 'check', 'unique', 'grant', 'revoke', 'commit', 'rollback',
  'savepoint', 'transaction', 'before', 'after', 'each', 'row', 'when', 'then',
  // Bash
  'echo', 'fi', 'done', 'esac', 'export', 'local', 'source',
]);

const BUILTINS = new Set([
  'True', 'False', 'None', 'true', 'false', 'null', 'nullptr', 'NULL', 'undefined', 'NaN',
  'self', 'this', 'super', 'String', 'Integer', 'Array', 'Object', 'Promise', 'Map', 'Set',
  'System', 'Math', 'Console', 'console', 'std', 'vector', 'string', 'pair', 'queue', 'stack',
  'priority_queue', 'map', 'unordered_map', 'set', 'cout', 'cin', 'endl', 'printf', 'scanf',
  'malloc', 'free', 'print', 'len', 'range', 'input', 'list', 'dict', 'tuple', 'str', 'abs',
  'min', 'max', 'sum', 'sorted', 'enumerate', 'zip', 'varchar', 'VARCHAR', 'INT', 'INTEGER',
  'DECIMAL', 'NUMERIC', 'DATE', 'TIMESTAMP', 'BOOLEAN', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
  'Serial', 'Arduino', 'WiFi', 'pinMode', 'digitalWrite', 'digitalRead', 'analogRead', 'delay',
]);

const TOKEN_COLORS: Record<TokenKind, string> = {
  plain: 'text-[#E4E4EF]',
  comment: 'text-[#6E7681] italic',
  string: 'text-[#7EE787]',
  keyword: 'text-[#C792EA] font-medium',
  function: 'text-[#79C0FF]',
  type: 'text-[#FFCB6B]',
  number: 'text-[#FFA657]',
  decorator: 'text-[#F778BA]',
  operator: 'text-[#89DDFF]',
};

function tokenizeLine(
  line: string,
  language: string,
  inBlockComment: boolean
): { tokens: CodeToken[]; nextInBlockComment: boolean } {
  const tokens: CodeToken[] = [];
  const lang = language.toLowerCase();
  const isSql = lang === 'sql';
  const isHashComment = lang === 'python' || lang === 'bash' || lang === 'shell';
  const isPreprocessor = lang === 'c' || lang === 'cpp';

  let i = 0;
  let blockComment = inBlockComment;
  const n = line.length;

  const push = (kind: TokenKind, value: string) => {
    if (!value) return;
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind) {
      last.value += value;
    } else {
      tokens.push({ kind, value });
    }
  };

  while (i < n) {
    // Inside multi-line /* ... */ comment
    if (blockComment) {
      const endIdx = line.indexOf('*/', i);
      if (endIdx === -1) {
        push('comment', line.slice(i));
        i = n;
      } else {
        push('comment', line.slice(i, endIdx + 2));
        i = endIdx + 2;
        blockComment = false;
      }
      continue;
    }

    const ch = line[i];
    const next = line[i + 1] ?? '';

    // Block comment start /*
    if (ch === '/' && next === '*') {
      const endIdx = line.indexOf('*/', i + 2);
      if (endIdx === -1) {
        push('comment', line.slice(i));
        blockComment = true;
        i = n;
      } else {
        push('comment', line.slice(i, endIdx + 2));
        i = endIdx + 2;
      }
      continue;
    }

    // Single-line comments: //, -- (SQL), # (Python/Bash)
    if (
      (ch === '/' && next === '/') ||
      (isSql && ch === '-' && next === '-') ||
      (isHashComment && ch === '#')
    ) {
      push('comment', line.slice(i));
      i = n;
      continue;
    }

    // C/C++ preprocessor (#include, #define, etc.)
    if (isPreprocessor && ch === '#') {
      let j = i + 1;
      while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j++;
      push('decorator', line.slice(i, j));
      i = j;
      continue;
    }

    // Python / TS decorators (@staticmethod)
    if (ch === '@' && /[a-zA-Z_]/.test(next)) {
      let j = i + 1;
      while (j < n && /[a-zA-Z0-9_.]/.test(line[j])) j++;
      push('decorator', line.slice(i, j));
      i = j;
      continue;
    }

    // Strings ('...', "...", `...`)
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      let j = i + 1;
      while (j < n) {
        if (line[j] === '\\' && j + 1 < n) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      push('string', line.slice(i, j));
      i = j;
      continue;
    }

    // Numbers (hex, float, int)
    if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z0-9_]/.test(line[i - 1]))) {
      let j = i;
      if (ch === '0' && (next === 'x' || next === 'X')) {
        j += 2;
        while (j < n && /[0-9a-fA-F_]/.test(line[j])) j++;
      } else {
        while (j < n && /[0-9._]/.test(line[j])) j++;
      }
      push('number', line.slice(i, j));
      i = j;
      continue;
    }

    // Identifiers, keywords, built-ins, function names
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);

      // Look ahead past spaces to see if this is a function call/definition
      let k = j;
      while (k < n && line[k] === ' ') k++;
      const followedByParen = line[k] === '(';

      const lower = word.toLowerCase();
      if (KEYWORDS.has(word) || (isSql && KEYWORDS.has(lower))) {
        push('keyword', word);
      } else if (BUILTINS.has(word) || (isSql && BUILTINS.has(word.toUpperCase()))) {
        push('type', word);
      } else if (followedByParen) {
        push('function', word);
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && word.length > 1) {
        push('type', word);
      } else {
        push('plain', word);
      }
      i = j;
      continue;
    }

    // Operators
    if (/[=+\-*/%<>!&|^~?:]/.test(ch)) {
      push('operator', ch);
      i++;
      continue;
    }

    // Everything else (whitespace, brackets, commas)
    push('plain', ch);
    i++;
  }

  return { tokens, nextInBlockComment: blockComment };
}

export function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface IdeCodeViewerProps {
  code: string;
  language?: string;
  fileName?: string;
  maxHeightClass?: string;
  compact?: boolean;
}

export const IdeCodeViewer: React.FC<IdeCodeViewerProps> = ({
  code,
  language = 'python',
  fileName,
  maxHeightClass = 'max-h-[480px]',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const normalizedCode = code.replace(/\r\n/g, '\n');
  const lines = useMemo(() => normalizedCode.split('\n'), [normalizedCode]);

  const highlightedLines = useMemo(() => {
    let inBlock = false;
    return lines.map((line) => {
      const res = tokenizeLine(line, language, inBlock);
      inBlock = res.nextInBlockComment;
      return res.tokens;
    });
  }, [lines, language]);

  const langLabel =
    CODE_LANGUAGES.find((l) => l.id === language.toLowerCase())?.label ?? language;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(normalizedCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-full rounded-2xl overflow-hidden bg-[#13141B] border border-black/[0.14] dark:border-white/[0.1] shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
      {/* Gemini-style IDE Header Bar */}
      <div className="px-3 sm:px-4 py-2.5 bg-[#1B1D27] border-b border-white/[0.08] flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 mr-1" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/85" />
          </div>
          <Code2 className="w-3.5 h-3.5 text-[#79C0FF] shrink-0" aria-hidden="true" />
          <span className="text-[11.5px] sm:text-[12px] font-mono font-semibold text-[#E4E4EF] truncate">
            {fileName || langLabel}
          </span>
          {fileName && (
            <span className="hidden min-[440px]:inline text-[11px] font-mono text-[#8B949E] shrink-0">
              · {langLabel}
            </span>
          )}
          <span className="hidden sm:inline text-[11px] font-mono tabular-nums text-[#8B949E] shrink-0">
            · {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] sm:text-[12px] font-medium transition-colors cursor-pointer shrink-0 ${
            copied
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-white/[0.06] hover:bg-white/[0.12] text-[#D4D4E0] border border-white/[0.08]'
          }`}
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sm:hidden">Copy</span>
              <span className="hidden sm:inline">Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Line-numbered Syntax-Highlighted Code Canvas */}
      <div className={`overflow-auto ${maxHeightClass}`}>
        <table className="w-full border-collapse font-mono text-[11.5px] sm:text-[13px] leading-[1.65]">
          <tbody>
            {highlightedLines.map((tokens, idx) => (
              <tr
                key={idx}
                className="hover:bg-white/[0.03] transition-colors"
              >
                <td
                  aria-hidden="true"
                  className={`select-none text-right align-top font-mono tabular-nums text-[#586074] border-r border-white/[0.07] bg-[#161720]/70 ${
                    compact ? 'px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-[11.5px] w-8 sm:w-9' : 'px-2.5 sm:px-3.5 py-0.5 text-[11px] sm:text-[12px] w-9 sm:w-12'
                  }`}
                >
                  {idx + 1}
                </td>
                <td className="px-3 sm:px-4 py-0.5 whitespace-pre text-[#E4E4EF] align-top">
                  {tokens.length === 0 ? (
                    '\u00A0'
                  ) : (
                    tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_COLORS[tok.kind]}>
                        {tok.value}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
