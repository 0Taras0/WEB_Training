import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useGetProductBySlugQuery } from "../../../services/apiProducts";
import { APP_ENV } from "../../../env";
import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/css/image-gallery.css";
import { Tooltip, Image } from "antd";
import LoadingScreen from "../../../components/ui/loading/LoadingScreen.tsx";
import {useAppSelector} from "../../../store";
import {useCart} from "../../../hooks/useCart.ts";
import type {ICartItem} from "../../../store/cartSlice.ts";

const ProductPage: React.FC = () => {
    const { slug, sizeId } = useParams<{ slug: string; sizeId?: string }>();
    const navigate = useNavigate();

    const { data: products, isLoading } = useGetProductBySlugQuery(slug!);

    const [selectedSize, setSelectedSize] = useState<number | null>(null);

    const {user} = useAppSelector(state => state.auth);

    const {addToCart} = useCart(user != null);

    useEffect(() => {
        if (products && products.length > 0) {
            const sizes = products.map((p) => p.productSize).filter(Boolean);

            if (sizes.length > 1 && !sizeId) {
                navigate(`/products/${slug}/${sizes[0]!.id}`, { replace: true });
            } else if (sizeId) {
                setSelectedSize(Number(sizeId));
            }
        }
    }, [products, sizeId, slug, navigate]);


    if (isLoading) return <div className="p-4"><LoadingScreen/></div>;
    if (!products || products.length === 0)
        return <div className="p-4">Продукт не знайдено</div>;

    const baseProduct = products[0];
    const sizes = products.map((p) => p.productSize).filter(Boolean);

    const currentProduct = selectedSize
        ? products.find((p) => p.productSize?.id === selectedSize) || baseProduct
        : baseProduct;

    const productImages = currentProduct.productImages || [];
    const images = productImages.map((img) => ({
        original: `${APP_ENV.IMAGES_1200_URL}${img.name}`,
        thumbnail: `${APP_ENV.IMAGES_400_URL}${img.name}`,
    }));

    const handleSizeClick = (sizeId: number) => {
        setSelectedSize(sizeId);
        navigate(`/products/${slug}/${sizeId}`, { replace: true });
    };

    const handleAddToCart = async () => {
        if (!currentProduct) return;

        const newItem: ICartItem = {
            id: currentProduct.id,
            productId: currentProduct.id,
            quantity: 1,
            sizeName: currentProduct.productSize?.name ?? "",
            price: currentProduct.price,
            imageName: currentProduct.productImages?.[0]?.name ?? "",
            categoryId: currentProduct.category?.id ?? 0,
            categoryName: currentProduct.category?.name ?? "",
            name: currentProduct.name,
        };

        await addToCart(newItem);
    };

    return (
        <div className="w-full max-w-7xl mx-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div>
                    {images.length > 0 ? (
                        <ImageGallery
                            items={images}
                            showPlayButton={false}
                            showFullscreenButton={true}
                            thumbnailPosition="bottom"
                        />
                    ) : (
                        <div className="w-full h-[500px] bg-gray-200 flex items-center justify-center rounded-2xl">
                            Нема фото
                        </div>
                    )}
                </div>

                <div>
                    <h1 className="text-3xl font-bold mb-4">{currentProduct.name}</h1>

                    <p className="text-2xl font-semibold text-gray-800 mb-2">
                        {currentProduct.price} грн
                    </p>

                    {currentProduct.productIngredients!.length > 0 && (
                        <div>
                            <strong>Інгредієнти:</strong>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {currentProduct.productIngredients!.map((ingredient) => (
                                    <Tooltip title={ingredient.name} key={ingredient.id}>
                                        <Image
                                            src={`${APP_ENV.IMAGES_400_URL}${ingredient.image}`}
                                            alt={ingredient.name}
                                            width={40}
                                            height={40}
                                            className="rounded-full"
                                            preview={false}
                                        />
                                    </Tooltip>
                                ))}
                            </div>
                        </div>
                    )}

                    {sizes.length > 1 && (
                        <div className="mb-6">
                            <p className="font-medium mb-2">Оберіть розмір:</p>
                            <div className="flex gap-3 flex-wrap">
                                {sizes.map((size) => (
                                    <button
                                        key={size!.id}
                                        onClick={() => handleSizeClick(size!.id)}
                                        className={`px-5 py-2 rounded-xl border text-lg transition ${
                                            selectedSize === size!.id
                                                ? "bg-orange-500 text-white border-orange-600"
                                                : "bg-white text-gray-700 border-gray-300 hover:border-orange-400"
                                        }`}
                                    >
                                        {size!.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        className={`bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 mt-5 rounded-full`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleAddToCart();
                        }}
                    >
                        В кошик
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductPage;
