"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";

// Import your utility functions
import { getDocumentBytag, getDocumentByAuthor, getDocumentByCategory } from "@/utils/doc-util";

// Chevron component for expand/collapse
function Chevron({ open }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
      fill="none"
    >
      <path
        d="M7 5l6 5-6 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const slug = (v) => encodeURIComponent(String(v ?? "").trim());
const normalize = (p) => (p || "").replace(/\/+$/, "");

// Function to filter docs by tag and include parent docs
function filterDocsByTag(docs, tag) {
  if (!tag) return docs;

  const taggedDocs = getDocumentBytag(docs, tag);
  const taggedIds = new Set(taggedDocs.map(doc => doc.id));
  
  // Include all parent documents of tagged docs
  const parentIds = new Set();
  taggedDocs.forEach(doc => {
    let current = doc;
    while (current && current.parent) {
      parentIds.add(current.parent);
      current = docs.find(d => d.id === current.parent);
    }
  });

  return docs.filter(doc => taggedIds.has(doc.id) || parentIds.has(doc.id));
}

export default function Sidebar({ docs = [] }) {
  const pathnameRaw = usePathname();
  const pathname = normalize(decodeURIComponent(pathnameRaw || ""));
  const searchParams = useSearchParams();
  const tag = searchParams.get('tag'); // Get tag from URL query params

  // Filter documents based on tag
  const filteredDocs = useMemo(() => 
    tag ? filterDocsByTag(docs, tag) : docs
  , [docs, tag]);

  const [rootNodes, setRootNodes] = useState([]);
  const [nonRootNodesGrouped, setNonRootNodesGrouped] = useState({});

  const { roots, childrenByParent } = useMemo(() => {
    const roots = [];
    const childrenByParent = {};

    for (const d of filteredDocs) {
      if (!d?.parent) {
        roots.push(d);
      } else {
        (childrenByParent[d.parent] ??= []).push(d);
      }
    }

    roots.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    for (const k of Object.keys(childrenByParent)) {
      childrenByParent[k].sort((a, b) => String(a.title).localeCompare(String(b.title)));
    }

    setRootNodes(roots);
    setNonRootNodesGrouped(childrenByParent);

    return { roots, childrenByParent };
  }, [filteredDocs]);

  const hrefForRoot = (r) => `/docs/${slug(r.id)}`;
  const hrefForChild = (r, c) => `/docs/${slug(r.id)}/${slug(c.id)}`;

  const isActive = (href) => normalize(href) === pathname;

  const computeOpen = () => {
    const open = {};
    for (const r of rootNodes) {
      const rootHref = hrefForRoot(r);
      const hasActive =
        isActive(rootHref) || pathname.startsWith(`${normalize(rootHref)}/`);
      if (hasActive) open[r.id] = true;
    }
    return open;
  };

  const [openGroups, setOpenGroups] = useState(() => computeOpen());
  useEffect(() => {
    setOpenGroups((prev) => ({ ...prev, ...computeOpen() }));
  }, [pathname, rootNodes.length]);

  const toggle = (id) => setOpenGroups((s) => ({ ...s, [id]: !s[id] }));

  // Get all unique tags from docs
  const allTags = useMemo(() => {
    const tagsSet = new Set();
    docs.forEach(doc => {
      if (doc.tags) {
        doc.tags.forEach(tag => tagsSet.add(tag));
      }
    });
    return Array.from(tagsSet).sort();
  }, [docs]);

  return (
    <div className="flex flex-col h-full mt-8 ">
      {/* Tag Filter Section */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Filter by Tag</h3>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/docs"
            className={`px-2 py-1 text-xs rounded-full ${!tag ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"}`}
          >
            All
          </Link>
          {allTags.map(t => (
            <Link
              key={t}
              href={`/docs?tag=${encodeURIComponent(t)}`}
              className={`px-2 py-1 text-xs rounded-full ${tag === t ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"}`}
            >
              {t}
            </Link>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <aside
        className="not-prose flex-1 overflow-auto rounded-none border-0 bg-white dark:bg-[#0B1120]"
        role="navigation"
        aria-label="Docs navigation"
      >
        <ul className="p-2">
          {rootNodes.length > 0 ? (
            rootNodes.map((root) => {
              const rootHref = hrefForRoot(root);
              const hasChildren = Array.isArray(nonRootNodesGrouped[root.id]);
              const groupOpen = !!openGroups[root.id];

              return (
                <li key={root.id} className="select-none">
                  <div className="flex items-center">
                    {hasChildren ? (
                      <button
                        type="button"
                        onClick={() => toggle(root.id)}
                        aria-expanded={groupOpen}
                        aria-controls={`group-${slug(root.id)}`}
                        className="
                          mr-1 inline-flex items-center justify-center rounded-md p-2
                          text-zinc-500 hover:text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/50
                          dark:text-zinc-400 dark:hover:text-zinc-100
                        "
                      >
                        <Chevron open={groupOpen} />
                      </button>
                    ) : (
                      <span className="w-8" aria-hidden="true" />
                    )}

                    <Link
                      href={rootHref}
                      aria-current={isActive(rootHref) ? "page" : undefined}
                      className={`
                        group/root relative block flex-1 rounded-md px-3 py-2 text-sm font-semibold
                        ring-offset-0 transition-colors
                        ${
                          isActive(rootHref)
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "text-zinc-900 hover:text-emerald-700 dark:text-zinc-50 dark:hover:text-emerald-300"
                        }
                        focus:outline-none focus:ring-2 focus:ring-emerald-500/50
                      `}
                    >
                      <span className="truncate">{root.title}</span>
                    </Link>
                  </div>

                  {hasChildren && groupOpen && (
                    <ul id={`group-${slug(root.id)}`} className="ml-12 mt-2 space-y-1">
                      {nonRootNodesGrouped[root.id].map((child) => {
                        const childHref = hrefForChild(root, child);
                        const active = isActive(childHref);
                        return (
                          <li key={child.id}>
                            <Link
                              href={childHref}
                              aria-current={active ? "page" : undefined}
                              className={`
                                block rounded-md px-3 py-1.5 text-sm transition-colors
                                ${active
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                                  : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-200 dark:hover:text-zinc-50"}
                                focus:outline-none focus:ring-2 focus:ring-emerald-500/50
                              `}
                            >
                              <span className="truncate">{child.title}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="my-2 h-px bg-zinc-100 dark:bg-zinc-800" />
                </li>
              );
            })
          ) : (
            <li className="p-4 text-center text-gray-500 dark:text-gray-400">
              No documents found for this tag.
            </li>
          )}
        </ul>
      </aside>
    </div>
  );
}
