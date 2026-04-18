import { useState, useCallback } from 'react';
import type { QueryParams } from '@/types';

export function useTableState(defaults?: Partial<QueryParams>) {
  const [params, setParams] = useState<QueryParams>({
    page: 1,
    pageSize: 10,
    sortColumn: 'createdAt',
    sortDirection: 'desc',
    filterLogic: 'AND',
    ...defaults,
  });

  const setSearch = useCallback((search: string) => {
    setParams((p) => ({ ...p, search: search || undefined, page: 1 }));
  }, []);

  const setSort = useCallback((column: string) => {
    setParams((p) => ({
      ...p,
      sortColumn: column,
      sortDirection: p.sortColumn === column && p.sortDirection === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const setPage = useCallback((page: number) => {
    setParams((p) => ({ ...p, page }));
  }, []);

  const setPageSize = useCallback((pageSize: number) => {
    setParams((p) => ({ ...p, pageSize, page: 1 }));
  }, []);

  const setFilterLogic = useCallback((logic: 'AND' | 'OR') => {
    setParams((p) => ({ ...p, filterLogic: logic, page: 1 }));
  }, []);

  const setFilters = useCallback((filters: Record<string, string>) => {
    setParams((p) => ({ ...p, filters, page: 1 }));
  }, []);

  const resetParams = useCallback(() => {
    setParams({ page: 1, pageSize: 10, sortColumn: 'createdAt', sortDirection: 'desc', filterLogic: 'AND' });
  }, []);

  return { params, setSearch, setSort, setPage, setPageSize, setFilterLogic, setFilters, resetParams };
}
