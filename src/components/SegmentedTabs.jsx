import React from 'react';

/**
 * 두세 개의 보기를 전환하는 분할 탭.
 * tabs: [{ key, label, hasUnread }]
 */
export default function SegmentedTabs({ tabs, value, onChange, label }) {
  return (
    <div className="w-full bg-white px-5 py-2.5">
      <div role="tablist" aria-label={label} className="flex w-full bg-fill rounded-xl p-1 gap-1">
        {tabs.map((tab) => {
          const selected = value === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.key)}
              className={`flex-1 h-9 flex items-center justify-center gap-1.5 text-sm font-semibold border-none cursor-pointer rounded-lg transition-colors ${
                selected
                  ? 'bg-white text-ink shadow-sm'
                  : 'bg-transparent text-ink-sub hover:text-ink-body'
              }`}
            >
              {tab.label}
              {tab.hasUnread && (
                <span className="w-1.5 h-1.5 bg-danger rounded-full">
                  <span className="sr-only">새 글 있음</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
