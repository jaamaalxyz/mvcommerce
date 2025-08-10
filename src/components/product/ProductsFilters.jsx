'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Search, Filter } from 'lucide-react';

export default function ProductsFilters({
  categories,
  currentFilters,
  totalProducts,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(currentFilters.search || '');

  const updateURL = (updates) => {
    const params = new URLSearchParams(searchParams);

    // Apply updates
    Object.entries(updates).forEach(([key, value]) => {
      if (value && value !== '') {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    // Reset to page 1 when filters change
    if (!updates.page) {
      params.delete('page');
    }

    // Navigate to new URL
    router.push(`/products?${params.toString()}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateURL({ search: searchTerm });
  };

  const handleCategoryChange = (category) => {
    updateURL({ category });
  };

  const handleSortChange = (sortBy) => {
    updateURL({ sortBy });
  };

  const clearFilters = () => {
    setSearchTerm('');
    router.push('/products');
  };

  const hasActiveFilters =
    currentFilters.search ||
    currentFilters.category ||
    currentFilters.sortBy !== 'createdAt';

  return (
    <div className="mb-8 space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 text-black"
          />
        </div>
        <Button type="submit">Search</Button>
        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters}>
            Clear All
          </Button>
        )}
      </form>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={currentFilters.category || ''}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white text-black"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <select
            value={currentFilters.sortBy || 'createdAt'}
            onChange={(e) => handleSortChange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white text-black"
          >
            <option value="createdAt">Newest</option>
            <option value="name">Name A-Z</option>
            <option value="price">Price Low to High</option>
            <option value="-price">Price High to Low</option>
          </select>
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600">
          {totalProducts} {totalProducts === 1 ? 'product' : 'products'} found
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {currentFilters.search && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
              Search: "{currentFilters.search}"
              <button
                onClick={() => {
                  setSearchTerm('');
                  updateURL({ search: '' });
                }}
                className="ml-1 text-gray-600 hover:text-gray-800"
              >
                ×
              </button>
            </span>
          )}
          {currentFilters.category && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
              Category:{' '}
              {categories.find((c) => c.slug === currentFilters.category)?.name}
              <button
                onClick={() => updateURL({ category: '' })}
                className="ml-1 text-gray-600 hover:text-gray-800"
              >
                ×
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
