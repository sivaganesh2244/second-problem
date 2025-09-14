// DataTable.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";

export interface Column<T> {
  key: string;
  title: string;
  dataIndex: keyof T;
  sortable?: boolean;
  render?: (value: any, row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  selectable?: boolean;
  selectionMode?: "single" | "multiple";
  onRowsSelect?: (selectedRows: T[]) => void;
  rowKey?: keyof T | ((row: T) => string | number);
}

function defaultGetRowId<T>(row: T, idx: number, rowKey?: keyof T | ((r: T) => string | number)) {
  if (!rowKey) return String(idx);
  if (typeof rowKey === "function") return String(rowKey(row));
  return String((row as any)[rowKey]);
}

export function DataTable<T extends Record<string, any>>(props: DataTableProps<T>) {
  const {
    data,
    columns,
    loading = false,
    selectable = false,
    selectionMode = "multiple",
    onRowsSelect,
    rowKey
  } = props;

  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const headerCheckboxRef = useRef<HTMLInputElement | null>(null);

  // Map rowId -> row for quick lookup
  const rowIdMap = useMemo(() => {
    const map = new Map<string, T>();
    data.forEach((row, idx) => {
      map.set(defaultGetRowId(row, idx, rowKey), row);
    });
    return map;
  }, [data, rowKey]);

  // Sorting logic
  const sortedData = useMemo(() => {
    if (!sortKey || !sortOrder) return data;
    const arr = [...data];
    arr.sort((a, b) => {
      const va = (a as any)[sortKey];
      const vb = (b as any)[sortKey];

      // handle undefined/null
      if (va == null && vb == null) return 0;
      if (va == null) return sortOrder === "asc" ? -1 : 1;
      if (vb == null) return sortOrder === "asc" ? 1 : -1;

      // numeric compare
      if (typeof va === "number" && typeof vb === "number") {
        return sortOrder === "asc" ? va - vb : vb - va;
      }

      // string compare
      const sa = String(va);
      const sb = String(vb);
      return sortOrder === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });
    return arr;
  }, [data, sortKey, sortOrder]);

  // update header checkbox indeterminate
  useEffect(() => {
    if (!selectable || selectionMode !== "multiple" || !headerCheckboxRef.current) return;
    const allVisible = sortedData.map((row, idx) => defaultGetRowId(row, idx, rowKey));
    const selectedCount = allVisible.filter((id) => selectedIds.has(id)).length;
    headerCheckboxRef.current.indeterminate = selectedCount > 0 && selectedCount < allVisible.length;
    headerCheckboxRef.current.checked = selectedCount === allVisible.length && allVisible.length > 0;
  }, [selectedIds, sortedData, selectable, selectionMode, rowKey]);

  // call onRowsSelect when selectedIds change
  useEffect(() => {
    if (!onRowsSelect) return;
    const rows = Array.from(selectedIds).map((id) => rowIdMap.get(id)).filter(Boolean) as T[];
    onRowsSelect(rows);
  }, [selectedIds, onRowsSelect, rowIdMap]);

  function handleSort(col: Column<T>) {
    if (!col.sortable) return;
    const key = col.dataIndex;
    if (sortKey !== key) {
      setSortKey(key);
      setSortOrder("asc");
      return;
    }
    // toggle
    if (!sortOrder) setSortOrder("asc");
    else if (sortOrder === "asc") setSortOrder("desc");
    else setSortOrder(null);
  }

  function toggleRowSelection(row: T, idx: number) {
    const id = defaultGetRowId(row, idx, rowKey);
    setSelectedIds((prev) => {
      const copy = new Set(prev);
      if (selectionMode === "single") {
        if (copy.has(id)) copy.clear();
        else {
          copy.clear();
          copy.add(id);
        }
      } else {
        if (copy.has(id)) copy.delete(id);
        else copy.add(id);
      }
      return copy;
    });
  }

  function toggleSelectAll() {
    if (selectionMode !== "multiple") return;
    const allIds = sortedData.map((row, idx) => defaultGetRowId(row, idx, rowKey));
    const allSelected = allIds.every((id) => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds((prev) => {
        const copy = new Set(prev);
        allIds.forEach((id) => copy.delete(id));
        return copy;
      });
    } else {
      setSelectedIds((prev) => {
        const copy = new Set(prev);
        allIds.forEach((id) => copy.add(id));
        return copy;
      });
    }
  }

  return (
    <div className="bg-blue-500 shadow rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Data Table</h2>
        <div className="text-sm text-gray-600">
          {selectedIds.size > 0 ? `${selectedIds.size} selected` : "No rows selected"}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed divide-y divide-black-500">
          <thead className="bg-gray-50">
            <tr>
              {selectable && (
                <th className="w-12 px-3 py-3 text-left">
                  {selectionMode === "multiple" ? (
                    <input
                      ref={headerCheckboxRef}
                      type="radio"
                      onChange={toggleSelectAll}
                      aria-label="Select all rows"
                      className="h-4 w-4"
                    />
                  ) : null}
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortKey === col.dataIndex && !!sortOrder;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className="px-4 py-3 text-left text-sm font-medium text-gray-700 select-none cursor-pointer"
                    onClick={() => handleSort(col)}
                    aria-sort={isSorted ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <div className="flex items-center gap-2">
                      <span>{col.title}</span>
                      {col.sortable && (
                        <svg className="h-3 w-3 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M6 9l6-6 6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M6 15l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {isSorted && (
                        <span className="text-xs text-gray-500">{sortOrder === "asc" ? "↑" : "↓"}</span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-black-500">
            {loading ? (
              // Loading skeleton rows
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  {selectable && <td className="px-3 py-4"><div className="h-4 w-4 bg-gray-200 rounded" /></td>}
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={(selectable ? 1 : 0) + columns.length} className="px-6 py-16 text-center text-sm text-gray-500">
                  No data. Try a different filter or add rows.
                </td>
              </tr>
            ) : (
              sortedData.map((row, idx) => {
                const id = defaultGetRowId(row, idx, rowKey);
                const checked = selectedIds.has(id);
                return (
                  <tr key={id} className={checked ? "bg-green-50" : ""}>
                    {selectable && (
                      <td className="px-3 py-3">
                        <input
                          type="radio"
                          checked={checked}
                          onChange={() => toggleRowSelection(row, idx)}
                          aria-checked={checked}
                          className="h-4 w-4"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                        {col.render ? col.render(row[col.dataIndex], row, idx) : String(row[col.dataIndex] ?? "-")}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
