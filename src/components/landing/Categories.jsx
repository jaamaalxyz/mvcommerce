import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { getFeaturedCategories } from '@/lib/data/categories';

const Categories = async () => {
  let categories = [];
  
  try {
    categories = await getFeaturedCategories(6);
  } catch (error) {
    console.error('Error fetching categories:', error);
  }

  // Placeholder categories if none are loaded
  const placeholderCategories = [
    {
      _id: '1',
      name: 'Electronics',
      slug: 'electronics',
      description: 'Latest gadgets and tech',
    },
    {
      _id: '2',
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion for everyone',
    },
    {
      _id: '3',
      name: 'Home & Garden',
      slug: 'home-garden',
      description: 'Everything for your home',
    },
    {
      _id: '4',
      name: 'Books',
      slug: 'books',
      description: 'Knowledge and entertainment',
    },
    {
      _id: '5',
      name: 'Sports',
      slug: 'sports',
      description: 'Gear for active lifestyle',
    },
    {
      _id: '6',
      name: 'Health & Beauty',
      slug: 'health-beauty',
      description: 'Care for yourself',
    },
  ];

  const displayCategories =
    categories.length > 0 ? categories : placeholderCategories;

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Shop by Category
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Explore our wide range of product categories
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayCategories.map((category) => (
            <Link key={category._id} href={`/products?category=${category.slug}`}>
              <Card className="h-32 hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 flex flex-col justify-center h-full">
                  <div className="text-center">
                    <div className="text-2xl mb-2">
                      {category.name === 'Electronics' && '📱'}
                      {category.name === 'Clothing' && '👕'}
                      {category.name === 'Home & Garden' && '🏠'}
                      {category.name === 'Books' && '📚'}
                      {category.name === 'Sports' && '⚽'}
                      {category.name === 'Health & Beauty' && '💄'}
                      {![
                        'Electronics',
                        'Clothing',
                        'Home & Garden',
                        'Books',
                        'Sports',
                        'Health & Beauty',
                      ].includes(category.name) && '🛍️'}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {category.description}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/products">
            <button className="text-gray-900 hover:text-gray-700 font-medium border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors">
              View all products →
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Categories;
