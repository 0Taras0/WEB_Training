import type {RcFile} from "antd/es/upload";

export interface ICategoryItem {
    id: number;
    name: string;
    slug: string;
    image: string;
}

export interface ICategoryCreate {
    name: string;
    slug: string;
    imageFile: RcFile | string;
}

export interface ICategoryEdit
{
    id: number;
    name: string;
    slug: string;
    imageFile: RcFile | string;
}

export interface ICategoryDelete
{
    id: number;
}

export interface ServerError {
    status: number;
    data: {
        errors: Record<string, string[]>;
    };
}

export interface IRegister
{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    imageFile: string;
}

export interface IAuthResponse {
    token: string;
}

export interface CategoryItemModel {
    id: number;
    name: string;
    slug: string;
    image: string;
}

export interface ProductSizeModel {
    id: number;
    name: string;
}

export interface ProductIngredientModel {
    id: number;
    name: string;
    image: string;
}

export interface ProductImageModel {
    id: number;
    name: string;
    priority: number;
}

export interface ProductItemModel {
    id: number;
    name: string;
    slug: string;
    price: number;
    category?: CategoryItemModel;
    productSize?: ProductSizeModel;
    productIngredients?: ProductIngredientModel[];
    productImages?: ProductImageModel[];
}

export interface IProductCreate {
    name: string;
    slug: string;
    price: number;
    categoryId: number;
    productSizeId?: number;
    ingredientIds?: number[];
    imageFiles?: File[];
}

export interface IAdminUserItem {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    image: string;
    dateCreated: string;
    roles: string[];
    loginTypes: string[];
}

export interface IPaginationModel {
    totalCount: number;
    totalPages: number;
    itemsPerPage: number;
    currentPage: number;
}

export interface ISearchResult<T> {
    items: T[];
    pagination: IPaginationModel;
}

export interface IUserSearchParams {
    name?: string;
    roles?: string[];
    page?: number;
    itemPerPage?: number;
    startDate?: string;
    endDate?: string;
}

export interface IAdminUserUpdateModel {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    imageFile?: File | null;
    password: string;
    roles: string[];
}

export interface IUserRoles {
    roles: string[];
}

export interface IAccountUpdateModel {
    firstName: string;
    lastName: string;
    email: string;
    imageFile?: File | null;
    password: string;
}

export interface IProductSearchParams {
    name?: string;
    slug?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    itemPerPage?: number;
}

export interface IProductSearchResult extends ISearchResult<ProductItemModel> {
    minPrice: number;
    maxPrice: number;
}