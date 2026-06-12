import { useState, useMemo } from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  title: string;
  dataIndex: keyof T | string;
  width?: number | string;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: { label: string; value: string }[];
  render?: (value: unknown, record: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: keyof T | ((record: T) => string);
  pageSize?: number;
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
  onRowClick?: (record: T) => void;
  className?: string;
  emptyText?: string;
}

type SortOrder = 'asc' | 'desc' | null;

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey,
  pageSize = 10,
  showSearch = true,
  searchPlaceholder = '搜索...',
  searchKeys,
  onRowClick,
  className,
  emptyText = '暂无数据',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const [searchText, setSearchText] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [openFilter, setOpenFilter] = useState<string | null>(null);

  const getRowKey = (record: T, index: number): string => {
    if (typeof rowKey === 'function') return rowKey(record);
    return String(record[rowKey] ?? index);
  };

  const getValue = (record: T, dataIndex: keyof T | string): unknown => {
    return record[dataIndex as keyof T];
  };

  const filteredData = useMemo(() => {
    let result = [...data];

    if (searchText && searchText.trim()) {
      const keyword = searchText.toLowerCase();
      result = result.filter((record) => {
        const keys = searchKeys || (columns.map((c) => c.dataIndex) as (keyof T)[]);
        return keys.some((key) => {
          const value = record[key];
          return value !== undefined && value !== null && String(value).toLowerCase().includes(keyword);
        });
      });
    }

    Object.entries(activeFilters).forEach(([key, values]) => {
      if (values.length > 0) {
        result = result.filter((record) => {
          const value = String(getValue(record, key) ?? '');
          return values.includes(value);
        });
      }
    });

    return result;
  }, [data, searchText, activeFilters, searchKeys, columns]);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortOrder) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = getValue(a, sortKey);
      const bVal = getValue(b, sortKey);

      let comparison = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal ?? '').localeCompare(String(bVal ?? ''));
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortOrder('asc');
    } else if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else if (sortOrder === 'desc') {
      setSortKey(null);
      setSortOrder(null);
    } else {
      setSortOrder('asc');
    }
  };

  const toggleFilter = (key: string, value: string) => {
    setActiveFilters((prev) => {
      const current = prev[key] || [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [key]: updated };
    });
  };

  const clearFilter = (key: string) => {
    setActiveFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border border-blue-500/20 bg-[#0A1628]/50',
        className
      )}
    >
      {showSearch && (
        <div className="flex items-center gap-3 border-b border-blue-500/20 p-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-md border border-blue-500/20 bg-[#0A1628] py-2 pl-9 pr-8 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all focus:border-blue-500/40 focus:shadow-[0_0_10px_rgba(24,144,255,0.15)]"
            />
            {searchText && (
              <button
                onClick={() => setSearchText('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="text-xs text-gray-500">
            共 <span className="text-blue-400 font-semibold tabular-nums">{sortedData.length}</span> 条
          </div>
        </div>
      )}

      <div className="relative flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-[#0A1628]/90 backdrop-blur">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'border-b border-blue-500/15 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    'text-gray-400 text-left'
                  )}
                  style={{ width: col.width }}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.title}</span>
                    {col.sortable && (
                      <button
                        onClick={() => handleSort(col.key)}
                        className="ml-1 text-gray-500 transition-colors hover:text-blue-400"
                      >
                        {sortKey === col.key && sortOrder === 'asc' ? (
                          <ChevronUp size={14} className="text-blue-400" />
                        ) : sortKey === col.key && sortOrder === 'desc' ? (
                          <ChevronDown size={14} className="text-blue-400" />
                        ) : (
                          <ChevronsUpDown size={14} />
                        )}
                      </button>
                    )}
                    {col.filterable && col.filterOptions && (
                      <div className="relative">
                        <button
                          onClick={() => setOpenFilter(openFilter === col.key ? null : col.key)}
                          className={cn(
                            'ml-1 transition-colors',
                            activeFilters[col.key]?.length
                              ? 'text-blue-400'
                              : 'text-gray-500 hover:text-blue-400'
                          )}
                        >
                          <Filter size={14} />
                        </button>
                        {openFilter === col.key && (
                          <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-blue-500/20 bg-[#0A1628] p-2 shadow-xl">
                            <div className="max-h-40 overflow-y-auto space-y-1">
                              {col.filterOptions.map((opt) => (
                                <label
                                  key={opt.value}
                                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-gray-300 hover:bg-white/5"
                                >
                                  <input
                                    type="checkbox"
                                    checked={activeFilters[col.key]?.includes(opt.value) || false}
                                    onChange={() => toggleFilter(col.key, opt.value)}
                                    className="rounded border-gray-600 bg-transparent accent-blue-500"
                                  />
                                  {opt.label}
                                </label>
                              ))}
                            </div>
                            {activeFilters[col.key]?.length > 0 && (
                              <button
                                onClick={() => clearFilter(col.key)}
                                className="mt-2 w-full rounded border border-gray-600/30 px-2 py-1 text-xs text-gray-400 hover:bg-white/5"
                              >
                                清除筛选
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-16 text-center text-sm text-gray-500"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              paginatedData.map((record, index) => (
                <tr
                  key={getRowKey(record, index)}
                  onClick={() => onRowClick?.(record)}
                  className={cn(
                    'border-b border-blue-500/5 transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-blue-500/5'
                  )}
                >
                  {columns.map((col) => {
                    const value = getValue(record, col.dataIndex);
                    return (
                      <td
                        key={col.key}
                        className={cn(
                          'px-3 py-2.5 text-gray-300',
                          col.align === 'center' && 'text-center',
                          col.align === 'right' && 'text-right tabular-nums'
                        )}
                      >
                        {col.render ? col.render(value, record, index) : String(value ?? '-')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sortedData.length > pageSize && (
        <div className="flex items-center justify-between border-t border-blue-500/20 px-3 py-2">
          <span className="text-xs text-gray-500">
            第 {safePage} / {totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
              disabled={safePage === 1}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-500/20 text-gray-400 transition-colors hover:bg-blue-500/10 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let page: number;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (safePage <= 3) {
                page = i + 1;
              } else if (safePage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = safePage - 2 + i;
              }
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    'flex h-7 min-w-7 items-center justify-center rounded-md border px-2 text-xs transition-colors',
                    safePage === page
                      ? 'border-blue-500/40 bg-blue-500/15 text-blue-400'
                      : 'border-blue-500/10 text-gray-400 hover:bg-blue-500/5 hover:text-blue-400'
                  )}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
              disabled={safePage === totalPages}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-500/20 text-gray-400 transition-colors hover:bg-blue-500/10 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
