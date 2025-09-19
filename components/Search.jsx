"use client";
import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import Image from "next/image";
import Link from "next/link";

const Search = ({ docs = [] }) => {
  const [searchResult, setSearchResult] = useState([]);
  const [term, setTerm] = useState("");

  const doSearch = useDebounce((value) => {
    const v = value.trim().toLowerCase();
    if (!v) {
      setSearchResult([]);
      return;
    }
    const found = docs.filter((doc) =>
      (doc.title ?? "").toLowerCase().includes(v)
    );
    setSearchResult(found);
  }, 500);

  function handleChange(event) {
    const value = event.target.value;
    setTerm(value);
    doSearch(value);
  }

  // ✅ close helper
  function closeSearchResult() {
    setTerm("");
    setSearchResult([]);
  }

  const showResults = term.trim().length > 0;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="relative flex items-center w-full">
        <Image
          src="/search.svg"
          alt="search"
          width={20}
          height={20}
          className="pointer-events-none absolute left-3 h-5 w-5"
        />
        <input
          type="text"
          value={term}
          placeholder="Search..."
          onChange={handleChange}
          className="w-full rounded-md border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm placeholder-gray-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
        />
      </div>

      {showResults && (
        <ul
          className="mt-2 w-full rounded-md border border-gray-200 bg-white shadow"
          role="listbox"
        >
          {searchResult.length > 0 ? (
            searchResult.map((doc) => (
              <li
                key={doc.id ?? doc.title}
                className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                role="option"
              >
                <Link
                  href={`/docs/${doc.id}`}
                  className="block w-full"
                  onClick={closeSearchResult}
                >
                  {doc.title}
                </Link>
              </li>
            ))
          ) : (
            <li className="px-4 py-2 text-sm text-gray-500">
              No results found
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default Search;
