import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';

export async function getCategories() {
  try {
    await connectDB();
    
    const categories = await Category.find({ isActive: true })
      .sort({ name: 1 })
      .lean();
    
    return categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

export async function getFeaturedCategories(limit = 6) {
  const categories = await getCategories();
  return categories.slice(0, limit);
}