import { Suspense } from 'react';
import ProductsGrid from '@/components/product/ProductsGrid';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import ProductsFilters from '@/components/product/ProductsFilters';

// Server Component for data fetching
async function getProducts(searchParams) {
  await connectDB();

  const page = parseInt(searchParams.page) || 1;
  const limit = 12;
  const category = searchParams.category;
  const search = searchParams.search;
  const sortBy = searchParams.sortBy || 'createdAt';
  const order = searchParams.order === 'asc' ? 1 : -1;

  // Build query
  let query = { status: 'active' };

  // Category filter
  if (category) {
    const categoryDoc = await Category.findOne({ slug: category });
    if (categoryDoc) {
      query.category = categoryDoc._id;
    }
  }

  // Search filter
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Calculate pagination
  const skip = (page - 1) * limit;

  // Get products with category population
  const [products, totalProducts] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalProducts / limit);

  return {
    products: JSON.parse(JSON.stringify(products)), // Serialize for client
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

async function getCategories() {
  await connectDB();

  const categories = await Category.find({ isActive: true })
    .sort({ name: 1 })
    .select('name slug')
    .lean();

  return JSON.parse(JSON.stringify(categories));
}

// Loading component
function ProductsLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
        </div>

        <div className="mb-8 space-y-4">
          <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex gap-4">
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm border border-gray-200 h-80 animate-pulse"
            >
              <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Main Server Component
export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  // Server-side data fetching
  const [{ products, pagination }, categories] = await Promise.all([
    getProducts(resolvedSearchParams),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Products</h1>
          <p className="text-gray-600">
            Discover our wide range of quality products available for cash on
            delivery.
          </p>
        </div>

        {/* Filters Component (Client Component for interactivity) */}
        <Suspense
          fallback={
            <div className="h-20 bg-gray-100 rounded animate-pulse mb-8"></div>
          }
        >
          <ProductsFilters
            categories={categories}
            currentFilters={searchParams}
            totalProducts={pagination.totalProducts}
          />
        </Suspense>

        {/* Products Grid (Server Component) */}
        <Suspense fallback={<ProductsLoading />}>
          <ProductsGrid products={products} pagination={pagination} />
        </Suspense>
      </div>
    </div>
  );
}
