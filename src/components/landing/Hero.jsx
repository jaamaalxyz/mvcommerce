import Link from 'next/link';
import Button from '@/components/ui/Button';
import Image from 'next/image';

const Hero = () => {
  return (
    <div className="relative bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
          <svg
            className="hidden lg:block absolute right-0 inset-y-0 h-full w-48 text-white transform translate-x-1/2"
            fill="currentColor"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points="50,0 100,0 50,100 0,100" />
          </svg>

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:max-w-2xl lg:w-full lg:px-8">
            <div className="sm:text-center lg:text-left">
              <div className="pt-12 sm:pt-16 lg:pt-20">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Shop with</span>{' '}
                  <span className="block text-black xl:inline">
                    confidence
                  </span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Discover quality products with our trusted cash-on-delivery
                  service. Shop from the comfort of your home and pay when your
                  order arrives at your doorstep.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link href="/products">
                      <Button size="lg" className="w-full sm:w-auto">
                        Shop Now
                      </Button>
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link href="/products">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto"
                      >
                        Browse Products
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Image */}
      <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
        <div className="h-56 w-full bg-gray-200 sm:h-72 md:h-96 lg:w-full lg:h-full flex items-center justify-center">
          <div className="text-center text-gray-400">
            <div className="text-4xl mb-2">📦</div>
            <Image
              src="https://images.unsplash.com/photo-1507248853396-d0022bede9c6"
              alt={`Photo by Clark Young on Unsplash`}
              fill
              sizes="(min-width: 640px) 32rem, 20rem"
              className="rounded-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
