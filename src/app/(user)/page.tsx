import Link from "next/link";

import NavbarWrapper from "../components/NavbarWrapper";
// import Category from "./components/Category";
import RestroCard from "../components/RestaurantCard";
import FoodItemCard from "../components/FoodItemCard";
import Footer from "../components/Footer";
import { getLandingPageMenuItems } from "@/actions/MenuItemAction";
import { getPublicBusinessInfo } from "@/actions/BusinessInfoAction";
import { Suspense } from "react";
import Skeleton from "../components/Skeleton";
import OrderTypeSelector from "../components/OrderTypeSelector";

import Hero from "../components/Hero";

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
        <div className="grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 ">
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
    <div className="grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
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
          allowDineIn={business.allowDineIn}
          allowPickup={business.allowPickup}
        />
      ))}
    </div>
  );
}

export default async function Home() {
  return (
    <div className="relative min-h-screen">
      <div className="fixed top-0 left-0 w-full z-50">
        <Suspense fallback={<div className="h-20 bg-white" />}>
          <NavbarWrapper />
        </Suspense>
      </div>
      <main className="relative min-h-screen w-full overflow-hidden bg-white">
        <Hero />
      </main>
      {/* <section className="pt-8 px-4 md:pt-16 md:px-8">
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
      </section> */}
      <section
        className="pt-8 px-4 md:pt-16 md:px-8 scroll-mt-24 pb-8"
        id="restaurant"
      >
        <h2 className="text-center font-bold font-[var(--font-syne)] pb-6 md:pb-8 text-2xl md:text-4xl lg:text-4xl xl:text-6xl">
          Explore the Restaurants
        </h2>
        <Suspense fallback={<Skeleton />}>
          <BusinessSection />
        </Suspense>
        <div className="flex flex-col items-center mt-8">
          <Link
            href="/allBusiness"
            className="bg-[#292D23] text-white px-8 py-4 hover:bg-[#788653] hover:shadow-xl tracking-widest transition-colors"
          >
            View More Businesses
          </Link>
        </div>
      </section>
      <section
        className="scroll-mt-24 bg-cover bg-center bg-repeat px-4 pb-10 pt-10 md:px-8 md:pt-16"
        id="fooditems"
        style={{ backgroundImage: `url(/pattern.jpg)` }}
      >
        <h2 className="pb-8 text-center font-[var(--font-syne)] text-3xl font-bold text-gray-900 md:pb-10 md:text-4xl lg:text-4xl xl:text-6xl">
          Popular Food Items
        </h2>
        <Suspense
          fallback={
            <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <Skeleton />
            </div>
          }
        >
          <MenuItemSection />
        </Suspense>
        <div className="mt-10 flex justify-center">
          <Link
            href="/allFoodItem"
            className="bg-[#292D23] text-white px-8 py-4 hover:bg-[#788653] hover:shadow-xl tracking-widest transition-colors"
          >
            View More Food Items
          </Link>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="relative mx-auto flex w-full flex-col items-center justify-between gap-8 overflow-hidden bg-[#292D23] px-6 py-12 text-white shadow-lg md:flex-row md:px-12 md:py-14">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 bg-[#788653]/20 blur-3xl" />

          <div className="relative z-10 text-center md:text-left">
            <h2 className="font-[var(--font-syne)] text-3xl font-extrabold tracking-tight sm:text-2xl md:text-4xl">
              Grow With Us.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-gray-300 md:text-base">
              Bring your restaurant online, reach more customers, and grow your
              business with us.
            </p>
          </div>

          <Link
            href="/business/signup"
            className="group relative z-10 inline-flex items-center gap-3 bg-[#788653] px-7 py-4 text-sm font-bold tracking-widest text-white transition-all duration-300 hover:bg-[#91A36A] hover:shadow-lg"
          >
            Register Your Business
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
