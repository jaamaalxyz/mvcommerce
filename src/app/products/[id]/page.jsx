import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import AddToCartButton from '@/components/product/AddToCartButton';
import { formatPrice } from '@/lib/utils';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import { ArrowLeft, Package, Truck, Shield, CreditCard } from 'lucide-react';

// Server Component for data fetching
async function getProduct(id) {
  try {
    await connectDB();

    const product = await Product.findById(id)
      .populate('category', 'name slug description')
      .lean();

    if (!product) {
      return null;
    }

    return JSON.parse(JSON.stringify(product));
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  return {
    title: `${product.name} | MVCommerce`,
    description: product.description,
  };
}

export default async function ProductDetailPage({ params }) {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);

  if (!product) {
    notFound();
  }

  const isOutOfStock = product.inventory?.stock === 0;
  const isLowStock =
    product.inventory?.stock <= product.inventory?.lowStockThreshold;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/products">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Image */}
          <div className="aspect-square relative bg-gray-100 rounded-lg overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <Package className="w-24 h-24 mx-auto mb-4 opacity-30" />
                <div className="text-lg opacity-70">No Image Available</div>
              </div>
            </div>

            {/* Stock Status Badge */}
            {isOutOfStock && (
              <div className="absolute top-4 left-4 bg-gray-900 text-white text-sm px-3 py-1 rounded">
                Out of Stock
              </div>
            )}
            {!isOutOfStock && isLowStock && (
              <div className="absolute top-4 left-4 bg-gray-600 text-white text-sm px-3 py-1 rounded">
                Only {product.inventory.stock} left!
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            {/* Category */}
            {product.category && (
              <div className="text-sm text-gray-500 mb-2">
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="hover:text-gray-700 underline"
                >
                  {product.category.name}
                </Link>
              </div>
            )}

            {/* Product Name */}
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mb-6">
              <span className="text-3xl font-bold text-gray-900">
                {formatPrice(product.price)}
              </span>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Description
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Stock Info */}
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {product.inventory?.stock} units available
                </span>
              </div>
            </div>

            {/* Add to Cart Component (Client Component) */}
            <AddToCartButton
              product={product}
              isOutOfStock={isOutOfStock}
              maxQuantity={product.inventory?.stock || 0}
            />
          </div>
        </div>

        {/* Features Section */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Why Choose MVCommerce?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-gray-100 rounded-lg">
                  <CreditCard className="w-5 h-5 text-gray-900" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    Cash on Delivery
                  </h3>
                  <p className="text-sm text-gray-600">
                    Pay when your order arrives at your doorstep
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-gray-100 rounded-lg">
                  <Truck className="w-5 h-5 text-gray-900" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Fast Delivery</h3>
                  <p className="text-sm text-gray-600">
                    Quick and reliable delivery service
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 p-2 bg-gray-100 rounded-lg">
                  <Shield className="w-5 h-5 text-gray-900" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    Quality Guarantee
                  </h3>
                  <p className="text-sm text-gray-600">
                    We stand behind our products
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
