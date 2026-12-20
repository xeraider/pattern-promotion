import { useState } from "react";

const PAGE_SIZE = 10;

// Search, filters and paging for a list that is already loaded. `getText` gives the text to
// search in a row. Each filter has an `id` and `matches(row, value)`. "" means no filter.
export function usePagedSearch(rows, { getText, filters }) {
  const [query, setQuery] = useState("");
  const [values, setValues] = useState({});
  const [requestedPage, setRequestedPage] = useState(1);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = rows.filter((row) => {
    const text = getText(row).toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      filters.every(({ id, matches }) => !values[id] || matches(row, values[id]))
    );
  });

  // The list can get shorter, for example after a booking changes.
  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return {
    query,
    values,
    page,
    pageCount,
    start,
    total: found.length,
    pageRows: found.slice(start, start + PAGE_SIZE),
    setPage: setRequestedPage,
    search(text) {
      setQuery(text);
      setRequestedPage(1);
    },
    filter(id, value) {
      setValues({ ...values, [id]: value });
      setRequestedPage(1);
    },
  };
}
