import React, { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';

interface CodeBlockProps {
  filename: string;
  language: 'php' | 'sql' | 'apache' | 'html-php';
  code: string;
  maxHeight?: string;
  highlightLines?: number[];
}

interface Token {
  type:
    | 'plain'
    | 'comment'
    | 'php-tag'
    | 'string'
    | 'variable'
    | 'keyword'
    | 'sql-keyword'
    | 'class-const'
    | 'html-tag'
    | 'attr'
    | 'number'
    | 'function';
  value: string;
}

const TOKEN_REGEX = new RegExp(
  [
    // 1. Comments (HTML, line //, #, block /* */)
    '(<!--[\\s\\S]*?-->|\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*|#[^\\n]*)',
    // 2. PHP open/close tags
    '(<\\?php|<\\?=|\\?>)',
    // 3. Strings (double, single, backtick)
    '("(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|`(?:\\\\.|[^`\\\\])*`)',
    // 4. PHP Variables
    '(\\$[a-zA-Z_][a-zA-Z0-9_]*)',
    // 5. HTML tags
    '(<\\/?[a-zA-Z][a-zA-Z0-9-]*|\\s*\\/?>)',
    // 6. SQL & Apache keywords
    '\\b(SELECT|INSERT\\s+INTO|UPDATE|DELETE\\s+FROM|FROM|WHERE|VALUES|SET|ORDER\\s+BY|DESC|ASC|CREATE\\s+TABLE|IF\\s+NOT\\s+EXISTS|INT|VARCHAR|DATETIME|AUTO_INCREMENT|PRIMARY\\s+KEY|NOT\\s+NULL|UNIQUE|DEFAULT|CURRENT_TIMESTAMP|RewriteEngine|RewriteRule|On)\\b',
    // 7. PHP keywords
    '\\b(namespace|use|class|extends|private|protected|public|function|return|if|else|elseif|foreach|as|try|catch|throw|new|require|require_once|include|include_once|empty|isset|exit|true|false|null|NULL)\\b',
    // 8. Classes & constants
    '\\b(Models|Database|User|Book|PDO|Exception|PARAM_STR|PARAM_INT|FETCH_OBJ|FETCH_ASSOC|FILTER_VALIDATE_EMAIL|PASSWORD_DEFAULT|QSA)\\b',
    // 9. Function calls
    '\\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\\s*\\()',
    // 10. Numbers
    '\\b(\\d+)\\b',
  ].join('|'),
  'g'
);

function tokenizeLine(code: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_REGEX)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      tokens.push({ type: 'plain', value: code.slice(lastIndex, matchIndex) });
    }

    const [
      full,
      comment,
      phpTag,
      str,
      variable,
      htmlTag,
      sqlKw,
      phpKw,
      classConst,
      fnCall,
      num,
    ] = match;

    if (comment !== undefined) {
      tokens.push({ type: 'comment', value: full });
    } else if (phpTag !== undefined) {
      tokens.push({ type: 'php-tag', value: full });
    } else if (str !== undefined) {
      tokens.push({ type: 'string', value: full });
    } else if (variable !== undefined) {
      tokens.push({ type: 'variable', value: full });
    } else if (htmlTag !== undefined) {
      tokens.push({ type: 'html-tag', value: full });
    } else if (sqlKw !== undefined) {
      tokens.push({ type: 'sql-keyword', value: full });
    } else if (phpKw !== undefined) {
      tokens.push({ type: 'keyword', value: full });
    } else if (classConst !== undefined) {
      tokens.push({ type: 'class-const', value: full });
    } else if (fnCall !== undefined) {
      tokens.push({ type: 'function', value: full });
    } else if (num !== undefined) {
      tokens.push({ type: 'number', value: full });
    } else {
      tokens.push({ type: 'plain', value: full });
    }

    lastIndex = matchIndex + full.length;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIndex) });
  }

  return tokens;
}

const TOKEN_CLASSES: Record<Token['type'], string> = {
  plain: 'text-slate-200',
  comment: 'text-slate-500 italic',
  'php-tag': 'text-rose-400 font-semibold',
  string: 'text-emerald-300',
  variable: 'text-sky-300',
  keyword: 'text-purple-400 font-medium',
  'sql-keyword': 'text-amber-300 font-semibold',
  'class-const': 'text-teal-300 font-medium',
  'html-tag': 'text-pink-400',
  attr: 'text-amber-200',
  number: 'text-orange-300',
  function: 'text-indigo-300',
};

const LANG_LABELS: Record<CodeBlockProps['language'], string> = {
  php: 'PHP 8',
  sql: 'SQL (MySQL)',
  apache: 'Apache',
  'html-php': 'HTML + PHP',
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
  filename,
  language,
  code,
  maxHeight = 'max-h-[300px]',
  highlightLines,
}) => {
  const [copied, setCopied] = useState(false);
  const highlightedSet = new Set(highlightLines ?? []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback textarea copy
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="kitty-codeblock rounded-xl overflow-hidden border border-slate-700/80 bg-[#0b1020] shadow-xl">
      {/* Code Header Bar */}
      <div className="kitty-codeblock-header flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-900/95 border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 mr-1 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <FileCode2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="text-xs font-mono text-slate-300 truncate" title={filename}>
            {filename}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/70">
            {LANG_LABELS[language]}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title="Copier le code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copié !</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copier</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className={`overflow-auto p-3.5 text-[12.5px] leading-relaxed font-mono ${maxHeight}`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = highlightedSet.has(lineNum);
              const tokens = tokenizeLine(line);
              return (
                <tr
                  key={idx}
                  className={
                    isHighlighted
                      ? 'bg-emerald-500/12 hover:bg-emerald-500/18'
                      : 'hover:bg-slate-800/35'
                  }
                >
                  <td
                    className={`select-none pl-2 pr-3 text-right text-[11px] w-8 align-top border-l-2 ${
                      isHighlighted
                        ? 'border-emerald-400 text-emerald-300 font-semibold'
                        : 'border-transparent text-slate-600'
                    }`}
                  >
                    {lineNum}
                  </td>
                  <td className="whitespace-pre text-slate-200 pr-3">
                    {tokens.length === 0 ? (
                      ' '
                    ) : (
                      tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                          {tok.value}
                        </span>
                      ))
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
