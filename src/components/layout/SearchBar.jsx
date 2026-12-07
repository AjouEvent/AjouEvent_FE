import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({
  keyword,
  setKeyword,
  setPage,
  setEvents,
  setSavedKeyword,
  setHasMore,
  placeholder = '검색어를 입력해 주세요',
}) => {
  const [inputTerm, setInputTerm] = useState(keyword);

  const search = (term) => {
    setPage?.(0);
    setHasMore?.(true);
    setEvents?.([]);
    setKeyword(term);
    setSavedKeyword?.(term);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    search(inputTerm);
  };

  const handleClear = () => {
    setInputTerm('');
    search('');
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="w-full px-5 py-3">
      <div className="flex w-full h-12 items-center bg-fill rounded-xl transition-shadow focus-within:ring-2 focus-within:ring-primary">
        <button
          type="submit"
          aria-label="검색"
          className="ml-1.5 shrink-0 flex items-center justify-center w-10 h-10 rounded-lg text-ink-mute hover:bg-fill-strong transition-colors"
        >
          <Search className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        </button>
        <input
          type="search"
          enterKeyHint="search"
          value={inputTerm}
          onChange={(e) => setInputTerm(e.target.value)}
          placeholder={placeholder}
          aria-label="검색어"
          className="flex-1 min-w-0 h-full bg-transparent border-none outline-none focus-visible:outline-none text-[15px] font-medium text-ink placeholder:text-ink-faint tracking-tight appearance-none [&::-webkit-search-cancel-button]:hidden"
        />
        {inputTerm && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="검색어 지우기"
            className="mr-1.5 shrink-0 flex items-center justify-center w-10 h-10 rounded-lg text-ink-mute hover:bg-fill-strong transition-colors"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
};

export default SearchBar;
