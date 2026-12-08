import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Tech 글 본문을 그린다. 글은 posts/ 의 블록 배열로 적는다.
 *
 * 블록: h2, h3, p, ul, ol, code, table, img, note, stats, swatches
 * 글자 안 꾸밈: **굵게**, `코드`
 */

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/g;

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded-md bg-fill text-[0.88em] text-ink font-mono [overflow-wrap:anywhere]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function Stats({ items }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-6">
      {items.map(({ label, before, after }) => (
        <div key={label} className="rounded-2xl bg-fill-subtle px-4 py-3.5">
          <p className="m-0 text-[14px] text-ink-sub font-medium break-keep">{label}</p>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            {before && (
              <>
                <span className="text-[15px] text-ink-sub line-through decoration-ink-faint">{before}</span>
                <ArrowRight className="w-4 h-4 text-ink-faint" aria-hidden="true" />
                <span className="sr-only">에서</span>
              </>
            )}
            <span className="text-[20px] font-bold text-primary tracking-tight">{after}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

// 색상 토큰 견본. 값은 index.css 의 :root 변수를 그대로 읽는다
function Swatches({ items }) {
  return (
    <ul className="m-0 my-5 p-0 list-none grid grid-cols-2 sm:grid-cols-3 gap-2">
      {items.map(({ token, desc }) => (
        <li key={token} className="flex items-center gap-2.5 rounded-xl border border-line-subtle px-3 py-2.5">
          <span
            className="w-8 h-8 shrink-0 rounded-lg border border-line"
            style={{ backgroundColor: `rgb(var(--${token}))` }}
            aria-hidden="true"
          />
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-ink font-mono truncate">{token}</span>
            <span className="block text-xs text-ink-sub break-keep">{desc}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Table({ head, rows }) {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-line-subtle" role="region" aria-label="표" tabIndex={0}>
      <table className="w-full border-collapse text-[14px] tabular-nums">
        <thead className="bg-fill-subtle">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-3 py-2.5 text-left font-semibold text-ink-sub break-keep">
                <Inline text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-line-subtle">
              {row.map((cell, c) => (
                <td key={c} className="px-3 py-2.5 text-ink-body align-top break-keep">
                  <Inline text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    // 글 제목이 h2 라서 본문의 큰 제목은 h3, 작은 제목은 h4 로 그린다
    case 'h2':
      return (
        <h3 className="m-0 mt-12 mb-4 text-ink text-[21px] font-bold leading-[1.4] tracking-tight break-keep first:mt-0">
          {block.text}
        </h3>
      );
    case 'h3':
      return (
        <h4 className="m-0 mt-8 mb-3 text-ink text-[18px] font-bold leading-[1.45] tracking-tight break-keep">
          {block.text}
        </h4>
      );
    case 'p':
      return (
        <p className="m-0 my-4 text-ink-body text-[17px] leading-[1.75] break-keep [overflow-wrap:anywhere]">
          <Inline text={block.text} />
        </p>
      );
    case 'ul':
    case 'ol': {
      const List = block.type;
      return (
        <List
          className={`m-0 my-4 pl-6 space-y-1.5 text-ink-body text-[17px] leading-[1.75] break-keep [overflow-wrap:anywhere] ${
            block.type === 'ul' ? 'list-disc' : 'list-decimal'
          } marker:text-ink-mute`}
        >
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <Inline text={item} />
            </li>
          ))}
        </List>
      );
    }
    case 'code':
      return (
        <div className="my-5 rounded-xl bg-fill-subtle overflow-hidden">
          {block.lang && (
            <div className="px-4 pt-2.5 text-xs font-semibold text-ink-sub uppercase">{block.lang}</div>
          )}
          <pre tabIndex={0} className="m-0 px-4 py-3 overflow-x-auto text-[13px] leading-[1.65] text-ink font-mono">
            <code>{block.code.trim()}</code>
          </pre>
        </div>
      );
    case 'table':
      return <Table head={block.head} rows={block.rows} />;
    case 'img':
      // 글자가 작은 그림이 많아, 누르면 원본을 새 탭에서 크게 볼 수 있게 한다
      return (
        <figure className="m-0 my-6">
          <a href={block.src} target="_blank" rel="noreferrer" className="block" aria-label={`${block.alt} (원본 크게 보기)`}>
            <img
              src={block.src}
              alt={block.alt}
              width={block.width}
              height={block.height}
              loading="lazy"
              decoding="async"
              className={`block h-auto mx-auto rounded-xl border border-line-subtle bg-white ${block.natural ? 'max-w-full' : 'w-full'}`}
            />
          </a>
          <figcaption className="mt-2 text-center text-[14px] text-ink-sub break-keep">
            {block.caption && <span>{block.caption} · </span>}
            <span>누르면 크게 볼 수 있어요</span>
          </figcaption>
        </figure>
      );
    case 'note':
      return (
        <div className="my-5 rounded-xl bg-primary-soft px-4 py-3.5 text-[15px] leading-[1.7] text-ink-body break-keep">
          <Inline text={block.text} />
        </div>
      );
    case 'stats':
      return <Stats items={block.items} />;
    case 'swatches':
      return <Swatches items={block.items} />;
    default:
      return null;
  }
}

export default function TechContent({ blocks }) {
  return (
    <div>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
