"use client";

import AdminButton from "@/components/AdminButton/AdminButton";
import AdminIcon from "@/components/AdminIcon/AdminIcon";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import styles from "./AdminList.module.css";

// A searchable table with pages. On phones each row becomes a card.
// `filters` is a list of { id, label, options: [{ value, label }], matches(row, value) }.
// `columns` is a list of { label, render(row), area }, where `area` places it on the card:
// "main", "status", "action", "extra", or nothing for the strip of labelled values.
export default function AdminList({
  title,
  description,
  addHref,
  addLabel,
  noun,
  rows,
  getKey,
  getText,
  searchLabel,
  filters,
  columns,
}) {
  const list = usePagedSearch(rows, { getText, filters });
  const count = `${list.total} ${list.total === 1 ? noun : `${noun}s`}`;

  return (
    <section className={styles.list}>
      <div className={styles.heading}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.description}>{description}</p>
        </div>
        <AdminButton variant="primary" href={addHref}>
          <AdminIcon name="plus" />
          {addLabel}
        </AdminButton>
      </div>

      <div className={styles.tools}>
        <label className={styles.search}>
          <AdminIcon name="search" />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={list.query}
            onChange={(event) => list.search(event.target.value)}
          />
        </label>
        {filters.map((filter) => (
          <span key={filter.id} className={styles.filter}>
            <select
              aria-label={filter.label}
              value={list.values[filter.id] ?? ""}
              onChange={(event) => list.filter(filter.id, event.target.value)}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <AdminIcon name="chevronDown" />
          </span>
        ))}
        <p className={styles.count} role="status">
          {count}
        </p>
      </div>

      {list.total === 0 ? (
        <p className={styles.empty}>
          {rows.length === 0 ? `No ${noun}s yet.` : `No ${noun}s match your search.`}
        </p>
      ) : (
        // The roles keep it a table for screen readers when CSS shows the rows as cards.
        <table role="table" className={styles.table}>
          <thead role="rowgroup">
            <tr role="row">
              {columns.map((column) => (
                <th key={column.label} role="columnheader" scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {list.pageRows.map((row) => (
              <tr key={getKey(row)} role="row">
                {columns.map((column) => (
                  <td
                    key={column.label}
                    role="cell"
                    data-label={column.label}
                    className={styles[column.area ?? "value"]}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {list.total > 0 && (
        <div className={styles.footer}>
          <p>
            Showing {list.start + 1}–{list.start + list.pageRows.length} of {count}
          </p>
          <div className={styles.pages}>
            <button
              type="button"
              aria-label="Previous page"
              disabled={list.page === 1}
              onClick={() => list.setPage(list.page - 1)}
            >
              <AdminIcon name="chevronLeft" />
            </button>
            <span className={styles.page}>{list.page}</span>
            <button
              type="button"
              aria-label="Next page"
              disabled={list.page === list.pageCount}
              onClick={() => list.setPage(list.page + 1)}
            >
              <AdminIcon name="chevronRight" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
