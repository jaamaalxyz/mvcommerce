'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, Edit, Trash2 } from 'lucide-react';

export default function ProductActions({ productId }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Refresh the page to show updated data
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product');
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Link href={`/products/${productId}`}>
        <button 
          className="text-indigo-600 hover:text-indigo-900"
          title="View Product"
        >
          <Eye className="w-4 h-4" />
        </button>
      </Link>
      <Link href={`/admin/products/${productId}/edit`}>
        <button 
          className="text-indigo-600 hover:text-indigo-900"
          title="Edit Product"
        >
          <Edit className="w-4 h-4" />
        </button>
      </Link>
      <button
        onClick={handleDelete}
        className="text-red-600 hover:text-red-900"
        title="Delete Product"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}