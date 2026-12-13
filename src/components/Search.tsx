"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export interface SearchCompany {
  ticker: string;
  name: string;
  sector: string;
  kind: "public" | "private";
}

export function Search({ companies }: { companies: SearchCompany[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies.slice(0, 6);
    const scored = companies
      .map((c) => {
        const ticker = c.ticker.toLowerCase();
        const name = c.name.toLowerCase();
        let score = 0;
        if (ticker === q) score = 100;
        else if (ticker.startsWith(q)) score = 80;
        else if (name.startsWith(q)) score = 60;
        else if (name.includes(q)) score = 40;
        else if (ticker.includes(q)) score = 30;
        else if (c.sector.toLowerCase().includes(q)) score = 10;
        return { c, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.c);
    return scored;
  }, [query, companies]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const go = (ticker: string) => {
    setOpen(false);
    setQuery("");
    setActive(0);
    router.push(`/stock/${ticker}`);
  };

  return (
    <div className="search" ref={wrapRef}>
      <div className={`search-field${open ? " is-open" : ""}`}>
        <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
          <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          id="site-search"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-list"
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `search-opt-${results[active].ticker}` : undefined}
          placeholder="Search a company or ticker — Apple, NVDA, SpaceX"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              if (results[active]) go(results[active].ticker);
            } else if (e.key === "Escape") {
              setOpen(false);
              inputRef.current?.blur();
            }
          }}
        />
        <kbd className="search-kbd" aria-hidden="true">⌘K</kbd>
      </div>
      {open ? (
        <div className="search-results" id="search-list" role="listbox" aria-label="Companies">
          <p className="search-label">{query.trim() ? "Matches" : "Popular right now"}</p>
          {results.length ? (
            results.map((c, i) => (
              <button
                key={c.ticker}
                id={`search-opt-${c.ticker}`}
                role="option"
                aria-selected={i === active}
                className={`search-result${i === active ? " active" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.ticker)}
              >
                <span className="search-ticker mono">{c.ticker}</span>
                <span className="search-name">{c.name}</span>
                <span className="search-sector">{c.kind === "private" ? "Private" : c.sector}</span>
                <span className="search-arrow" aria-hidden="true">↗</span>
              </button>
            ))
          ) : (
            <p className="search-empty">No company found. Try a ticker like NVDA or a name like Apple.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
