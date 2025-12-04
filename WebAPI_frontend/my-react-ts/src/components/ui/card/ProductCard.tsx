import {Card, Col} from 'antd';
import {APP_ENV} from "../../../env";
import {useAppSelector} from "../../../store";
import type {ICartItem} from "../../../store/cartSlice.ts";
import {useCart} from "../../../hooks/useCart.ts";
import {Link} from "react-router";

interface Ingredient {
    id: number;
    name: string;
    image: string;
}

interface ProductCardProps {
    product: {
        id: number;
        name: string;
        slug: string;
        price: number;
        productSize?: { name: string };
        ingredients?: Ingredient[];
        productImages?: { name: string }[];
    };
}


export const ProductCard: React.FC<ProductCardProps> = ({product}) => {
    const mainImage = product.productImages?.[0]?.name;
    const {user} = useAppSelector(state => state.auth);

    const {cart, addToCart} = useCart(user != null);

    const isInCart = cart.some(item =>
        product && item.productId === product.id
    );

    // console.log("cart", cart);
    // console.log("product", product);
    // console.log("isInCart", isInCart);
    const handleAddToCart = async () => {
        if (!product) return;

        console.log("product add", product);

        const newItem: ICartItem = {
            id: product.id,
            productId: product.id,
            quantity: 1,
            sizeName: product.productSize?.name ?? "",
            price: product.price,
            imageName: product.productImages?.[0]?.name ?? "",
            categoryId: 0,
            categoryName: "",
            name: product.name,
        };

        await addToCart(newItem);

    };

    return (
        <Col xs={24} sm={12} md={8} lg={6}>
            <div className="h-full flex">
                <Link to={`/products/${product.slug}`} className="w-full">
                    <Card
                        hoverable
                        className="w-full flex flex-col"
                        cover={
                            mainImage ? (
                                <img
                                    alt={product.name}
                                    src={`${APP_ENV.IMAGES_400_URL}${mainImage}`}
                                    className="h-[200px] object-cover"
                                />
                            ) : null
                        }
                        title={product.name}
                    >
                        <div className="flex flex-col justify-between flex-1">
                            <div>
                                <p><strong>Ціна:</strong> {product.price} грн</p>

                                {product.productSize && (
                                    <p><strong>Розмір:</strong> {product.productSize.name}</p>
                                )}

                                <button
                                    className={`${
                                        isInCart ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-700"
                                    } text-white font-bold py-2 px-4 mt-5 rounded-full`}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        if (!isInCart) handleAddToCart();
                                    }}
                                >
                                    {isInCart ? "Вже в кошику" : "В кошик"}
                                </button>
                            </div>
                        </div>
                    </Card>
                </Link>
            </div>
        </Col>
    );
};

export default ProductCard;