"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "antd";
import { IoIosSearch, IoIosClose } from "react-icons/io";
import { IoLocationSharp, IoPricetag } from "react-icons/io5";
import { HiHomeModern } from "react-icons/hi2";
import { FaDollarSign } from "react-icons/fa6";
import { ImSpinner2 } from "react-icons/im";
import { useDebounce } from "@/app/hooks/useDebounce";

type SuggestionCategory = "city" | "type" | "sale" | "name" | "price" | "rent";

interface SearchSuggestion {
  value: string;
  label: string;
  category: SuggestionCategory;
}

interface SearchInputProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

const categoryMeta: Record<SuggestionCategory, { header: string; Icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  city: { header: "City", Icon: IoLocationSharp },
  type: { header: "Type", Icon: HiHomeModern },
  sale: { header: "Sale Type", Icon: IoPricetag },
  name: { header: "Property", Icon: IoIosSearch },
  price: { header: "Price", Icon: FaDollarSign },
  rent: { header: "Rent", Icon: FaDollarSign },
};

export default function SearchInput({ onSearch, placeholder = "Search for a property..." }: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    fetch(`/api/properti/search?q=${encodeURIComponent(debouncedQuery)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!controller.signal.aborted) {
          setSuggestions(data.suggestions || []);
          setIsSearching(false);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Search error:", err);
          setIsSearching(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(true);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % suggestions.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          selectSuggestion(suggestions[selectedIndex]);
        } else {
          onSearch(query);
          setShowSuggestions(false);
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        break;
    }
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.value);
    onSearch(suggestion.value);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    setIsSearching(false);
    onSearch("");
  };

  const groupedSuggestions = suggestions.reduce<{ category: SuggestionCategory; items: SearchSuggestion[] }[]>(
    (groups, suggestion) => {
      const group = groups.find((g) => g.category === suggestion.category);
      if (group) {
        group.items.push(suggestion);
      } else {
        groups.push({ category: suggestion.category, items: [suggestion] });
      }
      return groups;
    },
    []
  );

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <Input
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && setShowSuggestions(true)}
          placeholder={placeholder}
          variant="borderless"
          className="!bg-transparent w-full py-[18px] px-3.5 outline-none pr-12"
          classNames={{ input: "!bg-transparent !text-grey-90 dark:!text-white placeholder:!text-grey-60" }}
          autoComplete="off"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="text-grey-60 hover:text-grey-90 dark:text-grey-40 dark:hover:text-white"
              aria-label="Clear search"
            >
              <IoIosClose size={20} />
            </button>
          )}
          {isSearching ? (
            <ImSpinner2 size={18} className="animate-spin text-purple-60" aria-label="Searching..." />
          ) : (
            <IoIosSearch className="text-grey-60 dark:text-grey-40" size={20} />
          )}
        </div>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-grey-10 border border-grey-15 dark:border-grey-15 rounded-lg shadow-lg z-50 max-h-80 overflow-auto">
          {groupedSuggestions.map((group) => (
            <div key={group.category}>
              <div className="px-4 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-grey-60 dark:text-grey-40 bg-grey-10/50 dark:bg-grey-15/40">
                {categoryMeta[group.category].header}
              </div>
              {group.items.map((suggestion) => {
                const index = suggestions.indexOf(suggestion);
                const { Icon } = categoryMeta[group.category];
                return (
                  <button
                    key={`${suggestion.category}-${suggestion.value}`}
                    type="button"
                    onClick={() => selectSuggestion(suggestion)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full px-4 py-2.5 text-left flex items-center gap-3 transition-colors ${
                      index === selectedIndex ? "bg-grey-10 dark:bg-grey-15" : "hover:bg-grey-10 dark:hover:bg-grey-15"
                    }`}
                  >
                    <span className="flex items-center justify-center w-8 h-8 rounded-md bg-grey-10 dark:bg-grey-15 text-purple-60 shrink-0">
                      <Icon size={16} />
                    </span>
                    <p className="flex-1 min-w-0 truncate font-medium text-grey-90 dark:text-white">{suggestion.label}</p>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}