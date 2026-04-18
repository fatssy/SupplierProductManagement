// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  supplierId?: string;
  supplierName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  productCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface SupplierDetail extends Omit<Supplier, 'productCount'> {
  products: Product[];
}

// ─── API Shapes ───────────────────────────────────────────────────────────────

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiError {
  status: number;
  message: string;
  errors: string[];
}

export interface CsvRowError {
  rowNumber: number;
  column: string;
  message: string;
}

export interface CsvValidateResult {
  valid: boolean;
  count?: number;
  errors?: CsvRowError[];
}

export interface UploadCsvResult {
  success: boolean;
  importedCount?: number;
  errors?: CsvRowError[];
}

// ─── Request Payloads ─────────────────────────────────────────────────────────

export interface CreateProductPayload {
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  supplierId?: string;
}

export interface UpdateProductPayload extends CreateProductPayload {}

export interface CreateSupplierPayload {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface UpdateSupplierPayload extends CreateSupplierPayload {}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface SortParams {
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface FilterParams {
  search?: string;
  filterLogic?: 'AND' | 'OR';
  filters?: Record<string, string>;
}

export type QueryParams = PaginationParams & SortParams & FilterParams;

// ─── UI State ─────────────────────────────────────────────────────────────────

export type DetailPanelEntity = 'product' | 'supplier' | null;

export interface UnsavedChangesState {
  hasChanges: boolean;
  pendingNavigation: string | null;
}
