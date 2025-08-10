import Pagination from '@/components/ui/Pagination';
import { Search } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductsGrid({ products, pagination }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <Search className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">
            No products found
          </h3>
          <p className="text-gray-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            showAddToCart={true}
          />
        ))}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && <Pagination pagination={pagination} />}
    </>
  );
}
