import Link from "next/link";

import Navbar from "./components/Navbar";
import Category from "./components/Category";
import RestroCard from "./components/RestaurantCard";
import FoodItemCard from "./components/FoodItemCard";
import Footer from "./components/Footer";
import { getLandingPageMenuItems } from "@/actions/MenuItemAction";
import { getPublicBusinessInfo } from "@/actions/BusinessInfoAction";
import { Suspense } from "react";
import Skeleton from "./components/Skeleton";
import OrderTypeSelector from "./components/OrderTypeSelector";
const categories = [
  {
    id: 1,
    name: "Momo",
    url: "/momo2.jfif",
  },
  {
    id: 2,
    name: "Thakali Khana",
    url: "/khana.jfif",
  },
  {
    id: 3,
    name: "Noodles",
    url: "/noodles.jfif",
  },
  {
    id: 4,
    name: "Newari Khaja Set",
    url: "/khaja.jfif",
  },
  {
    id: 5,
    name: "Pizza",
    url: "/pizza.jfif",
  },
  {
    id: 6,
    name: "Keema Noodles",
    url: "/pizza.jfif",
  },
  {
    id: 7,
    name: "Tea",
    url: "/pizza.jfif",
  },
  {
    id: 8,
    name: "Sekuwa",
    url: "/pizza.jfif",
  },
  {
    id: 9,
    name: "Biryani",
    url: "/pizza.jfif",
  },
  {
    id: 10,
    name: "Desserts",
    url: "/pizza.jfif",
  },
];

async function MenuItemSection() {
  const result = await getLandingPageMenuItems();
  return (
    <div>
      {result.success && result.menuItems.length > 0 ? (
        <div className="flex flex-wrap justify-center md:justify-between gap-6">
          {result.menuItems.map((item) => (
            <FoodItemCard
              key={item.id}
              id={item.id}
              name={item.name}
              description={item.description}
              price={Number(item.price)}
              imageUrl={item.imageUrl}
              restaurantName={item.business.name}
              businessId={item.business.id}
              allowDineIn={item.business.allowDineIn}
              allowPickup={item.business.allowPickup}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500">
          No food items available yet.
        </p>
      )}
    </div>
  );
}
async function BusinessSection() {
  const result = await getPublicBusinessInfo();

  const businesses = result.businesses;

  if (!businesses.length) {
    return <p className="text-gray-500">No businesses available.</p>;
  }

  return (
    <div className="flex flex-wrap gap-5">
      {businesses.map((business) => (
        <RestroCard
          key={business.id}
          id={business.id}
          name={business.name}
          description={business.description}
          address={business.address}
          businessType={business.businessType}
          coverUrl={business.coverUrl}
          logoUrl={business.logoUrl}
        />
      ))}
    </div>
  );
}

export default async function Home() {
  return (
    <div className="relative min-h-screen">
      <div className="fixed top-0 left-0 w-full z-50">
        <Navbar />
      </div>
      <main className="relative min-h-screen w-full overflow-hidden bg-white">
        <div
          className="absolute inset-0 bg-[url('/backgroundTable.png')] bg-contain
     [clip-path:polygon(100%_0%,100%_100%,100%_100%,0%_100%)]"
        />
        <div
          className="absolute top-center left-center bg-blue-600
  [clip-path:circle(40%_at_50%_50%)]"
        />

        {/* Hero Content */}
        <div className="relative z-10 flex min-h-screen items-center px-8 md:px-16">
          {/* Left Side */}
          <div className="w-1/2">
            <h1 className="text-5xl font-bold">
              Food at your pace. Dine In or Out at your Comfort
            </h1>
            <OrderTypeSelector />
            <input
              type="text"
              placeholder="Search Food or Restaurant"
              className="mt-6 rounded-xl bg-white px-4 py-4"
            />
          </div>

          {/* Right Side */}
          <div className="relative w-1/2">
            <img src="/thakali_khana.png" alt="Thakali food" />
            <img src="/momo.png" alt="Momo" />
            <img src="/omelet.png" alt="Omelet" />
          </div>
        </div>
      </main>
      {/* <main className="relative h-screen w-full bg-[url('/backgroundTable.png')] bg-cover bg-center bg-no-repeat px-8 px-16">
        <div className="flex items-center min-h-screen">
          <div className="flex-1">
            <h1 className="text-white font-bold text-6xl">
              Food at your pace.Dine In or Out at your Comfort
            </h1>
            <input
              type="text"
              placeholder="Search Food or Restaurant"
              className="bg-white py-4 px-4 rounded-xl"
            />
          </div>
          <div className="relative flex-1">
            <img src="thakali_khana.png" alt="" className="absolute" />
            <img src="/momo.png" alt="" className="absolute" />
            <img src="/omelet.png" alt="" className="absolute" />
          </div>
        </div>
      </main> */}
      <section className="pt-8 px-4 md:pt-16 md:px-8">
        <div>
          <h2 className="text-center font-bold pb-4 text-3xl">
            Choose a Category
          </h2>
          <div className="flex gap-6 flex-wrap w-full border-box items-center justify-center justify-between">
            {categories.map((category) => (
              <Category
                key={category.id}
                name={category.name}
                url={category.url}
              />
            ))}
          </div>
          <button className="bg-red-200 rounded-xl px-4 py-2 ">
            View More
          </button>
        </div>
      </section>
      <section
        className="pt-8 px-4 md:pt-16 md:px-8 scroll-mt-24"
        id="restaurant"
      >
        <h2 className="text-center font-bold pb-4 text-3xl">
          Explore the Restaurants
        </h2>
        <Suspense fallback={<Skeleton />}>
          <BusinessSection />
        </Suspense>
        <div className="flex flex-col items-center mt-8">
          <Link
            href="/allBusiness"
            className="bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-red-600 transition"
          >
            View More Businesses
          </Link>
        </div>
      </section>
      <section
        className="pt-8 px-4 md:pt-16 md:px-8 scroll-mt-24"
        id="fooditems"
      >
        <h2 className="text-center font-bold pb-4 text-3xl">
          Popular Food Items
        </h2>
        <Suspense
          fallback={
            <div>
              <Skeleton />
            </div>
          }
        >
          <MenuItemSection />
        </Suspense>
        <div className="flex flex-col items-center mt-8">
          <Link
            href="/allFoodItem"
            className="bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-red-600 transition"
          >
            View More Food Items
          </Link>
        </div>
      </section>
      <section className="py-8 px-4 md:py-16 md:px-8">
        <div className="w-full bg-black text-white py-8 px-4 flex flex-col justify-between items-center rounded-xl md:flex-row">
          <h2 className="font-bold text-4xl">Grow With Us.</h2>
          <button className="bg-red-200 p-4 rounded-xl mt-4 md:mt-0">
            Register Your Business
          </button>
        </div>
      </section>
      <Footer />
    </div>
  );
}
