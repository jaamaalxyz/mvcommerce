'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const NewProductPage = () => {
  const [categories, setCategories] = useState([]);
  const router = useRouter();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleCreateProduct = async (formData) => {
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push('/admin/products?success=Product created successfully');
        return null;
      } else {
        const data = await response.json();
        return data.error || 'Failed to create product';
      }
    } catch (error) {
      return 'An error occurred. Please try again.';
    }
  };

  return (
    <div className="px-6">
      <div className="mb-8">
        <Link href="/admin/products" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-2">Add New Product</h1>
        <p className="text-gray-600 mt-2">Create a new product for your store</p>
      </div>
      <div className="max-w-2xl">
        <ProductForm categories={categories} onSubmit={handleCreateProduct} />
      </div>
    </div>
  );
};

export default NewProductPage;