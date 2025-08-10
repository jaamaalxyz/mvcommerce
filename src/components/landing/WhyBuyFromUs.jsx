import { Truck, Shield, CreditCard, Users } from 'lucide-react';

const WhyBuyFromUs = () => {
  const features = [
    {
      icon: CreditCard,
      title: 'Cash on Delivery',
      description:
        'Pay when your order arrives at your doorstep. No need for online payments or credit cards.',
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description:
        'Quick and reliable delivery service to get your products to you as soon as possible.',
    },
    {
      icon: Shield,
      title: 'Quality Guarantee',
      description:
        'We stand behind the quality of our products with a satisfaction guarantee.',
    },
    {
      icon: Users,
      title: '24/7 Customer Support',
      description:
        'Our friendly support team is here to help you with any questions or concerns.',
    },
  ];

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Why Choose MVCommerce?
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
            We&apos;re committed to providing you with the best online shopping
            experience with features designed to make your life easier.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-gray-100 rounded-lg">
                  <IconComponent className="w-6 h-6 text-gray-900" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-base text-gray-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Ready to start shopping?
            </h3>
            <p className="text-gray-600 mb-6">
              Join thousands of satisfied customers who trust MVCommerce for
              their online shopping needs.
            </p>
            <div className="flex justify-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">1000+</div>
                <div className="text-sm text-gray-600">Happy Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">500+</div>
                <div className="text-sm text-gray-600">Products</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">99%</div>
                <div className="text-sm text-gray-600">Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhyBuyFromUs;
