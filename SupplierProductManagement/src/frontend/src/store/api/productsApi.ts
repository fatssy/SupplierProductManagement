import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Product,
  PagedResult,
  QueryParams,
  CreateProductPayload,
  UpdateProductPayload,
  CsvValidateResult,
  UploadCsvResult,
} from '@/types';

export const productsApi = createApi({
  reducerPath: 'productsApi',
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
  tagTypes: ['Product'],
  endpoints: (build) => ({
    // ── Queries ────────────────────────────────────────────────────────────
    getProducts: build.query<PagedResult<Product>, QueryParams>({
      query: ({ page = 1, pageSize = 10, search, filterLogic, sortColumn, sortDirection, filters }) => ({
        url: '/products',
        params: { page, pageSize, search, filterLogic, sortColumn, sortDirection, ...filters },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),

    getProductById: build.query<Product, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Product', id }],
    }),

    // ── Mutations ──────────────────────────────────────────────────────────
    createProduct: build.mutation<Product, CreateProductPayload>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    updateProduct: build.mutation<Product, { id: string; body: UpdateProductPayload }>({
      query: ({ id, body }) => ({ url: `/products/${id}`, method: 'PUT', body }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    deleteProduct: build.mutation<void, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    validateProductsCsv: build.mutation<CsvValidateResult, FormData>({
      query: (formData) => ({
        url: '/products/csv/validate',
        method: 'POST',
        body: formData,
      }),
    }),

    importProductsCsv: build.mutation<UploadCsvResult, FormData>({
      query: (formData) => ({
        url: '/products/csv/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useValidateProductsCsvMutation,
  useImportProductsCsvMutation,
} = productsApi;
