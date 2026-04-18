import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Supplier,
  SupplierDetail,
  PagedResult,
  QueryParams,
  CreateSupplierPayload,
  UpdateSupplierPayload,
  CsvValidateResult,
  UploadCsvResult,
} from '@/types';

export const suppliersApi = createApi({
  reducerPath: 'suppliersApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Supplier'],
  endpoints: (build) => ({
    getSuppliers: build.query<PagedResult<Supplier>, QueryParams>({
      query: ({ page = 1, pageSize = 10, search, filterLogic, sortColumn, sortDirection, filters }) => ({
        url: '/suppliers',
        params: { page, pageSize, search, filterLogic, sortColumn, sortDirection, ...filters },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Supplier' as const, id })),
              { type: 'Supplier', id: 'LIST' },
            ]
          : [{ type: 'Supplier', id: 'LIST' }],
    }),

    getSupplierById: build.query<SupplierDetail, string>({
      query: (id) => `/suppliers/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Supplier', id }],
    }),

    createSupplier: build.mutation<Supplier, CreateSupplierPayload>({
      query: (body) => ({ url: '/suppliers', method: 'POST', body }),
      invalidatesTags: [{ type: 'Supplier', id: 'LIST' }],
    }),

    updateSupplier: build.mutation<Supplier, { id: string; body: UpdateSupplierPayload }>({
      query: ({ id, body }) => ({ url: `/suppliers/${id}`, method: 'PUT', body }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Supplier', id },
        { type: 'Supplier', id: 'LIST' },
      ],
    }),

    deleteSupplier: build.mutation<void, string>({
      query: (id) => ({ url: `/suppliers/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Supplier', id },
        { type: 'Supplier', id: 'LIST' },
      ],
    }),

    validateSuppliersCsv: build.mutation<CsvValidateResult, FormData>({
      query: (formData) => ({
        url: '/suppliers/csv/validate',
        method: 'POST',
        body: formData,
      }),
    }),

    importSuppliersCsv: build.mutation<UploadCsvResult, FormData>({
      query: (formData) => ({
        url: '/suppliers/csv/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: [{ type: 'Supplier', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetSuppliersQuery,
  useGetSupplierByIdQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
  useValidateSuppliersCsvMutation,
  useImportSuppliersCsvMutation,
} = suppliersApi;
