import {createApi} from "@reduxjs/toolkit/query/react";
import {createBaseQuery} from "../utilities/createBaseQuery.ts";
import type {
    IProductCreate,
    IProductSearchParams,
    IProductSearchResult,
    ProductIngredientModel,
    ProductItemModel,
    ProductSizeModel
} from "./types.ts";
import {serialize} from "object-to-formdata";

export const apiProducts = createApi({
    reducerPath: 'api/products',
    baseQuery: createBaseQuery('products'),
    tagTypes: ['Products'],
    endpoints: (builder) => ({
        getAllProducts: builder.query<ProductItemModel[], void>({
            query: () => '',
            providesTags: ['Products'],
        }),
        getProductBySlug: builder.query<ProductItemModel[], string>({
            query: (slug: string) => `slug/${slug}`
        }),
        searchProducts: builder.query<IProductSearchResult, IProductSearchParams>({
            query: (params) => ({
                url: 'search',
                params,
            })
        }),
        addProduct: builder.mutation<void, IProductCreate>({
            query: (product) => {
                const formData = serialize(product);

                return {
                    url: "create",
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: ['Products'],
        }),
        getIngredients: builder.query<ProductIngredientModel[], void>({
            query: () => {

                return {
                    url: "ingredients",
                    method: "GET"
                };
            }
        }),
        getSizes: builder.query<ProductSizeModel[], void>({
            query: () => {

                return {
                    url: "sizes",
                    method: "GET"
                };
            }
        }),
    }),
});

export const {
    useGetAllProductsQuery,
    useAddProductMutation,
    useGetIngredientsQuery,
    useGetSizesQuery,
    useSearchProductsQuery,
    useGetProductBySlugQuery
} = apiProducts;