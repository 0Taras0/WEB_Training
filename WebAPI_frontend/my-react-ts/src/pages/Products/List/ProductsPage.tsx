import {Breadcrumb, Button, Card, Col, Input, InputNumber, Row, Select, Slider} from "antd";
import {useLocation, useNavigate} from "react-router-dom";
import {useState} from "react";
import {useSearchProductsQuery} from "../../../services/apiProducts.ts";
import LoadingScreen from "../../../components/ui/loading/LoadingScreen.tsx";
import ProductCard from "../../../components/ui/card/ProductCard.tsx";
import Pagination from "../../../components/ui/pagination/Pagination.tsx";
import type {IProductSearchParams, ProductItemModel} from "../../../services/types.ts";
import {useGetAllCategoriesQuery} from "../../../services/apiCategory.ts";
import {Link} from "react-router";

const {Search} = Input;
const ITEMS_PER_PAGE = 12;

export const ProductsPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const parseQueryParams = (): IProductSearchParams => {
        const params = new URLSearchParams(location.search);
        return {
            name: params.get("name") || undefined,
            minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : undefined,
            maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined,
            page: parseInt(params.get("page") || "1", 10),
            itemPerPage: parseInt(params.get("itemPerPage") || `${ITEMS_PER_PAGE}`),
            //@ts-ignore
            categoryId: params.get("categoryId") || undefined,
        };
    };

    const [searchParams, setSearchParams] = useState<IProductSearchParams>(parseQueryParams);

    const updateSearchParams = (updated: Partial<IProductSearchParams>) => {
        const newParams = {...searchParams, ...updated};
        setSearchParams(newParams);

        const urlParams = new URLSearchParams();
        if (newParams.name) urlParams.set("name", newParams.name);
        if (newParams.minPrice !== undefined) urlParams.set("minPrice", String(newParams.minPrice));
        if (newParams.maxPrice !== undefined) urlParams.set("maxPrice", String(newParams.maxPrice));
        if (newParams.page) urlParams.set("page", String(newParams.page));
        if (newParams.itemPerPage) urlParams.set("itemPerPage", String(newParams.itemPerPage));
        if (newParams.categoryId) urlParams.set("categoryId", String(newParams.categoryId));

        navigate({search: urlParams.toString()}, {replace: true});
    };

    const {data, isLoading, isError} = useSearchProductsQuery(searchParams);
    const {data: categories} = useGetAllCategoriesQuery();


    if (isLoading) return <LoadingScreen/>;
    if (isError) return <p>Помилка при завантаженні продуктів</p>;

    const products = data?.items ?? [];
    const pagination = data?.pagination;

    const handlePageChange = (newPage: number) => {
        updateSearchParams({page: newPage});
    };

    const resetFilters = () => {
        updateSearchParams({
            name: undefined,
            minPrice: undefined,
            maxPrice: undefined,
            page: 1,
            itemPerPage: ITEMS_PER_PAGE,
            categoryId: undefined,
        });
    };

    const groupedProducts = Object.values(
        products.reduce((acc, product) => {
            if (!acc[product.slug]) {
                acc[product.slug] = {
                    ...product,
                    variations: [],
                };
            }
            acc[product.slug].variations.push(product);
            return acc;
        }, {} as Record<string, ProductItemModel & { variations: ProductItemModel[] }>)
    );

    return (
        <div style={{padding: 24}}>
            <Breadcrumb style={{marginBottom: 16}}>
                <Breadcrumb.Item>
                    <Link to={"/"}>Головна</Link>
                </Breadcrumb.Item>

                <Breadcrumb.Item onClick={resetFilters}>
                    <Link to={"/products"}>Продукти</Link>
                </Breadcrumb.Item>

                {searchParams.categoryId && categories && (
                    <Breadcrumb.Item>
                        {
                            categories.find(cat => String(cat.id) === String(searchParams.categoryId))
                                ?.name || "Категорія"
                        }
                    </Breadcrumb.Item>
                )}
            </Breadcrumb>

            <Row gutter={16}>
                <Col xs={24} sm={8} md={6} lg={5}>
                    <Card title="Фільтри" bordered={false}>
                        <Search
                            placeholder="Пошук продуктів"
                            allowClear
                            value={searchParams.name || ""}
                            onChange={(e) =>
                                updateSearchParams({name: e.target.value || undefined, page: 1})
                            }
                            style={{marginBottom: 16}}
                        />

                        <div style={{marginBottom: 16}}>
                            <span>Ціна:</span>
                            <Row gutter={8} style={{marginTop: 8, marginBottom: 8}}>
                                <Col span={12}>
                                    <InputNumber
                                        min={data?.minPrice ?? 0}
                                        max={data?.maxPrice ?? 10000}
                                        value={searchParams.minPrice ?? data?.minPrice}
                                        onChange={(val) =>
                                            updateSearchParams({
                                                minPrice: val ?? undefined,
                                                page: 1,
                                            })
                                        }
                                        style={{width: "100%"}}
                                        placeholder="Мін"
                                    />
                                </Col>
                                <Col span={12}>
                                    <InputNumber
                                        min={data?.minPrice ?? 0}
                                        max={data?.maxPrice ?? 10000}
                                        value={searchParams.maxPrice ?? data?.maxPrice}
                                        onChange={(val) =>
                                            updateSearchParams({
                                                maxPrice: val ?? undefined,
                                                page: 1,
                                            })
                                        }
                                        style={{width: "100%"}}
                                        placeholder="Макс"
                                    />
                                </Col>
                            </Row>

                            <Slider
                                range
                                min={data?.minPrice ?? 0}
                                max={data?.maxPrice ?? 10000}
                                value={[
                                    searchParams.minPrice ?? data?.minPrice ?? 0,
                                    searchParams.maxPrice ?? data?.maxPrice ?? 0,
                                ]}
                                onChange={(val) =>
                                    updateSearchParams({
                                        minPrice: (val as [number, number])[0],
                                        maxPrice: (val as [number, number])[1],
                                        page: 1,
                                    })
                                }
                            />
                        </div>

                        <div style={{marginBottom: 16}}>
                            <span>Категорія:</span>
                            <Select
                                allowClear
                                placeholder="Виберіть категорію"
                                style={{width: "100%", marginTop: 8}}
                                value={searchParams.categoryId}
                                onChange={(val) =>
                                    updateSearchParams({
                                        categoryId: val ?? undefined,
                                        page: 1,
                                    })
                                }
                                options={categories?.map((cat) => ({
                                    label: cat.name,
                                    value: String(cat.id)
                                }))}
                            />
                        </div>


                        <Button type="default" block onClick={resetFilters}>
                            Скинути фільтри
                        </Button>
                    </Card>
                </Col>

                <Col xs={24} sm={16} md={18} lg={19}>
                    <Row gutter={[16, 16]}>
                        {groupedProducts.map((productGroup) => (
                            <ProductCard
                                key={productGroup.slug}
                                product={productGroup}
                            />
                        ))}
                    </Row>

                    {pagination && (
                        <Pagination
                            currentPage={pagination.currentPage}
                            totalPages={pagination.totalPages}
                            onPageChange={handlePageChange}
                        />
                    )}
                </Col>
            </Row>
        </div>
    );
};

export default ProductsPage;