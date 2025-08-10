import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ProductForm from '@/components/admin/ProductForm';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import { connectDB } from '@/lib/db';

async function getProduct(id) {
  await connectDB();
  const product = await Product.findById(id).populate('category').lean();
  if (!product) {
    return notFound();
  }
  // Mongoose returns an object with a circular reference, so we need to serialize it
  return JSON.parse(JSON.stringify(product));
}

async function getCategories() {
  await connectDB();
  const categories = await Category.find({}).lean();
  return JSON.parse(JSON.stringify(categories));
}

async function updateProduct(formData) {
  'use server';
  const { id, ...data } = formData;
  try {
    await connectDB();
    await Product.findByIdAndUpdate(id, data);
  } catch (error) {
    return { error: 'Failed to update product.' };
  }
  redirect('/admin/products?success=Product updated successfully');
}

export default async function EditProductPage({ params }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  const [product, categories] = await Promise.all([
    getProduct(id),
    getCategories(),
  ]);

  const handleUpdateProduct = async (formData) => {
    'use server';
    const result = await updateProduct({ id, ...formData });
    if (result?.error) {
      return result.error;
    }
  };

  return (
    <div className="px-6">
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-2">Edit Product</h1>
        <p className="text-gray-600 mt-2">Update the details of your product</p>
      </div>
      <div className="max-w-2xl">
        <ProductForm
          product={product}
          categories={categories}
          onSubmit={handleUpdateProduct}
          isEditing={true}
        />
      </div>
    </div>
  );
}
