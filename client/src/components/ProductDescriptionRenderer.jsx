import React from 'react';

/**
 * Intelligent Markdown & Plain-Text Parser for Product Descriptions.
 *
 * Requirements:
 * 1. Zero raw markdown syntax visible to users (###, **, *, -, etc. are never displayed literally).
 * 2. Plain-text line breaks are preserved accurately.
 * 3. 100% XSS-safe (uses pure React virtual DOM elements, zero dangerouslySetInnerHTML).
 * 4. Consistent typography and spacing tailored for ValorVault.
 */

function parseDescriptionBlocks(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks = [];
  let currentParagraphLines = [];
  let currentList = null;

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        lines: [...currentParagraphLines]
      });
      currentParagraphLines = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Empty line separates blocks
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    // Markdown Heading (e.g. # H1, ## H2, ### H3, #### H4)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim()
      });
      continue;
    }

    // Unordered List item (e.g. - item, * item, • item, + item)
    // Avoid matching **bold** as list item by using negative lookahead for second asterisk
    const bulletMatch = trimmed.match(/^([-•+]|\*(?!\*))\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(bulletMatch[2].trim());
      continue;
    }

    // Ordered List item (e.g. 1. item, 2) item)
    const orderedMatch = trimmed.match(/^(\d+)[\.\)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(orderedMatch[2].trim());
      continue;
    }

    // Regular line inside paragraph block
    if (currentList) {
      flushList();
    }
    currentParagraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}

/**
 * Tokenizes and renders inline markdown formatting:
 * - Bold: **text** or __text__
 * - Italic: *text* or _text_
 * - Bold-Italic: ***text*** or ___text___
 * - Inline Code: `text`
 * - Strikethrough: ~~text~~
 * Strips dangerous HTML tags while letting React escape all string contents.
 */
function renderInlineContent(text) {
  if (!text || typeof text !== 'string') return null;

  // Sanitize away any raw HTML tags for safety and clean display
  const sanitized = text.replace(/<\/?[a-zA-Z][^>]*>/g, '');

  const tokens = [];
  const regex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*]+?\*|___[^_]+?___|__[^_]+?__|_[^_]+?_|`[^`]+?`|~~[^~]+?~~)/g;

  let lastIndex = 0;
  let match;
  let keyCount = 0;

  while ((match = regex.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(sanitized.substring(lastIndex, match.index));
    }

    const t = match[0];
    if (t.startsWith('***') && t.endsWith('***') && t.length > 6) {
      tokens.push(
        <strong key={`bi-${keyCount++}`} className="font-bold text-[#F4F7FA]">
          <em className="italic">{t.slice(3, -3)}</em>
        </strong>
      );
    } else if (t.startsWith('___') && t.endsWith('___') && t.length > 6) {
      tokens.push(
        <strong key={`bi-${keyCount++}`} className="font-bold text-[#F4F7FA]">
          <em className="italic">{t.slice(3, -3)}</em>
        </strong>
      );
    } else if (t.startsWith('**') && t.endsWith('**') && t.length > 4) {
      tokens.push(
        <strong key={`b-${keyCount++}`} className="font-bold text-[#F4F7FA]">
          {t.slice(2, -2)}
        </strong>
      );
    } else if (t.startsWith('__') && t.endsWith('__') && t.length > 4) {
      tokens.push(
        <strong key={`b-${keyCount++}`} className="font-bold text-[#F4F7FA]">
          {t.slice(2, -2)}
        </strong>
      );
    } else if (t.startsWith('*') && t.endsWith('*') && t.length > 2) {
      tokens.push(
        <em key={`i-${keyCount++}`} className="italic text-[#98A4B5]">
          {t.slice(1, -1)}
        </em>
      );
    } else if (t.startsWith('_') && t.endsWith('_') && t.length > 2) {
      tokens.push(
        <em key={`i-${keyCount++}`} className="italic text-[#98A4B5]">
          {t.slice(1, -1)}
        </em>
      );
    } else if (t.startsWith('`') && t.endsWith('`') && t.length > 2) {
      tokens.push(
        <code key={`c-${keyCount++}`} className="px-1.5 py-0.5 rounded-md bg-[#202936] text-[#25D3C0] border border-[#27313D] font-mono text-xs font-semibold">
          {t.slice(1, -1)}
        </code>
      );
    } else if (t.startsWith('~~') && t.endsWith('~~') && t.length > 4) {
      tokens.push(
        <span key={`s-${keyCount++}`} className="line-through text-[#718096]">
          {t.slice(2, -2)}
        </span>
      );
    } else {
      tokens.push(t);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < sanitized.length) {
    tokens.push(sanitized.substring(lastIndex));
  }

  // Ensure no unclosed markdown tags remain in plain text strings
  return tokens.map((tok, idx) => {
    if (typeof tok === 'string') {
      const cleaned = tok
        .replace(/^#+\s*/g, '')
        .replace(/^\*\*|\*\*$/g, '')
        .replace(/^__|^__$/g, '');
      return <React.Fragment key={`txt-${idx}`}>{cleaned}</React.Fragment>;
    }
    return tok;
  });
}

export default function ProductDescriptionRenderer({
  content,
  className = ''
}) {
  if (!content || (typeof content === 'string' && !content.trim())) {
    return (
      <div className={`text-sm text-[#718096] italic ${className}`}>
        Verified digital gaming item with encrypted credentials release.
      </div>
    );
  }

  const blocks = parseDescriptionBlocks(content);

  return (
    <div className={`product-description-content text-sm sm:text-base text-[#98A4B5] leading-relaxed font-sans space-y-3 ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'heading') {
          switch (block.level) {
            case 1:
              return (
                <h1 key={bIdx} className="font-heading font-black text-xl sm:text-2xl text-[#F4F7FA] mt-5 mb-2.5 tracking-tight first:mt-0">
                  {renderInlineContent(block.text)}
                </h1>
              );
            case 2:
              return (
                <h2 key={bIdx} className="font-heading font-extrabold text-lg sm:text-xl text-[#F4F7FA] mt-4 mb-2 tracking-tight first:mt-0">
                  {renderInlineContent(block.text)}
                </h2>
              );
            case 3:
              return (
                <h3 key={bIdx} className="font-heading font-bold text-base sm:text-lg text-[#F4F7FA] mt-4 mb-2 tracking-tight first:mt-0">
                  {renderInlineContent(block.text)}
                </h3>
              );
            case 4:
            default:
              return (
                <h4 key={bIdx} className="font-heading font-bold text-sm sm:text-base text-[#F4F7FA] mt-3 mb-1.5 uppercase tracking-wide first:mt-0">
                  {renderInlineContent(block.text)}
                </h4>
              );
          }
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="space-y-2 my-2.5 pl-0.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#98A4B5] leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#718096] mt-2.5 shrink-0" />
                  <span className="flex-1">{renderInlineContent(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={bIdx} className="space-y-2 my-2.5 pl-0.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#98A4B5] leading-relaxed">
                  <span className="font-mono font-bold text-xs text-[#718096] mt-1 shrink-0 min-w-[1.25rem]">
                    {itemIdx + 1}.
                  </span>
                  <span className="flex-1">{renderInlineContent(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <div key={bIdx} className="leading-relaxed space-y-1">
              {block.lines.map((line, lineIdx) => (
                <div key={lineIdx} className="leading-relaxed min-h-[1.5em]">
                  {renderInlineContent(line)}
                </div>
              ))}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
