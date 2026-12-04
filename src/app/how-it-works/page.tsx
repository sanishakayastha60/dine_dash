"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ShoppingBag,
  CalendarCheck,
  Search,
  Utensils,
  Clock,
  CheckCircle2,
  MapPin,
  Smartphone,
  ChevronDown,
  Star,
  ShieldCheck,
  Heart,
  Users,
} from "lucide-react";

// FOOD PICKUP STEPS
const pickupSteps = [
  {
    number: "01",
    icon: Search,
    title: "Discover Restaurants",
    description:
      "Explore nearby restaurants and discover delicious meals from your favorite places.",
  },
  {
    number: "02",
    icon: Utensils,
    title: "Choose Your Food",
    description:
      "Browse restaurant menus, select your favorite dishes, and customize your order.",
  },
  {
    number: "03",
    icon: ShoppingBag,
    title: "Place Your Order",
    description:
      "Review your order, complete checkout, and select your preferred pickup time.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Pick Up & Enjoy",
    description:
      "Visit the restaurant, collect your freshly prepared food, and enjoy your meal!",
  },
];

// TABLE RESERVATION STEPS
const reservationSteps = [
  {
    number: "01",
    icon: Search,
    title: "Find Your Restaurant",
    description:
      "Discover restaurants based on location, cuisine, and your dining preferences.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Choose Date & Time",
    description:
      "Select your preferred dining date, available time slot, and number of guests.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Confirm Reservation",
    description:
      "Submit your reservation details and receive confirmation from the restaurant.",
  },
  {
    number: "04",
    icon: Utensils,
    title: "Enjoy Your Dining",
    description:
      "Arrive at the restaurant, take your seat, and enjoy a wonderful dining experience.",
  },
];

// BENEFITS
const benefits = [
  {
    icon: Clock,
    title: "Save Your Time",
    description:
      "Order ahead and avoid unnecessary waiting. Plan your dining experience with ease.",
  },
  {
    icon: MapPin,
    title: "Discover Nearby Restaurants",
    description:
      "Find exciting restaurants and explore different cuisines around you.",
  },
  {
    icon: ShieldCheck,
    title: "Convenient Experience",
    description:
      "Manage your food pickup orders and table reservations in one place.",
  },
  {
    icon: Heart,
    title: "More Ways to Enjoy Food",
    description:
      "Whether you're dining out or picking up, enjoy food on your terms.",
  },
];

// FAQ DATA
const faqs = [
  {
    question: "How do I place a food pickup order?",
    answer:
      "Browse restaurants, choose your favorite dishes, add them to your cart, and complete checkout. Select an available pickup time before confirming your order.",
  },
  {
    question: "Can I schedule my food pickup for later?",
    answer:
      "Yes, if the restaurant offers scheduled pickup, you can select a suitable available pickup time during checkout.",
  },
  {
    question: "How do I reserve a restaurant table?",
    answer:
      "Choose a restaurant, select your preferred date and time, enter the number of guests, and submit your reservation.",
  },
  {
    question: "Will I receive a reservation confirmation?",
    answer:
      "You can view your reservation status through your account. Confirmation depends on the restaurant's reservation process.",
  },
  {
    question: "Can I cancel my reservation?",
    answer:
      "Cancellation depends on the restaurant's cancellation policy. Check your reservation details for available cancellation options.",
  },
  {
    question: "Do I need an account to use the platform?",
    answer:
      "You may explore available restaurants and menus without an account. An account may be required to place orders or make reservations.",
  },
];

// REUSABLE SECTION HEADING
function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <span className="mb-4 inline-flex rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
        {eyebrow}
      </span>

      <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 leading-7 text-gray-500">{description}</p>
    </div>
  );
}

function StepsSection({
  steps,
  title,
  description,
  eyebrow,
}: {
  steps: typeof pickupSteps;
  title: string;
  description: string;
  eyebrow: string;
}) {
  return (
    <section className="px-5 py-20 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-orange-200 hover:shadow-xl"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                    <Icon size={26} />
                  </div>

                  <span className="text-4xl font-bold text-gray-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative bg-[#fff8f2] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
              <Star size={15} fill="currentColor" />
              Food made simple
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Good Food.
              <span className="block text-orange-500">Easy Pickup.</span>
              Simple Reservations.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-600">
              Discover your favorite restaurants, order delicious meals for
              pickup, or reserve your table in just a few clicks. Enjoy a better
              dining experience with everything in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/allBusiness"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
              >
                Explore Restaurants
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/reservations"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-4 font-semibold text-gray-800 transition hover:border-orange-300 hover:text-orange-600"
              >
                Book a Table
                <CalendarCheck size={18} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-orange-500" size={17} />
                Easy ordering
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-orange-500" size={17} />
                Simple booking
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-orange-200/50 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=85"
                alt="Delicious restaurant food"
                width={900}
                height={700}
                priority
                unoptimized
                className="h-[380px] w-full object-cover sm:h-[480px]"
              />
            </div>

            <div className="absolute -bottom-7 -left-4 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-xl sm:left-[-35px]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <ShoppingBag size={24} />
              </div>

              <div>
                <p className="font-bold text-gray-900">Your food, your way!</p>

                <p className="text-xs text-gray-500">
                  Pickup or dine-in reservations
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-orange-500">
            Simple. Convenient. Delicious.
          </span>

          <h2 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            Your Dining Experience, Made Easier
          </h2>

          <p className="mt-5 leading-8 text-gray-500">
            Whether you're grabbing a quick bite or planning a special dinner,
            we make it easier to connect with restaurants. Choose how you want
            to enjoy your next meal.
          </p>
        </div>
      </section>

      {/* FOOD PICKUP */}
      <div className="bg-gray-50">
        <StepsSection
          eyebrow="01 — Food Pickup"
          title="Order Ahead. Pick Up. Enjoy."
          description="Get your favorite meals without unnecessary waiting. Here's how easy food pickup can be."
          steps={pickupSteps}
        />
      </div>

      {/* PICKUP BANNER */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 overflow-hidden rounded-3xl bg-orange-500 p-8 text-white md:grid-cols-2 md:p-14">
          <div>
            <ShoppingBag size={42} className="mb-6" />

            <h2 className="text-3xl font-bold sm:text-4xl">
              Skip the Wait, Not the Flavor.
            </h2>

            <p className="mt-5 max-w-lg leading-8 text-orange-50">
              Order your favorite dishes in advance and collect them when
              they're ready. Enjoy convenience without compromising on great
              food.
            </p>

            <Link
              href="/restaurants"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-orange-600 transition hover:bg-orange-50"
            >
              Start Ordering
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-2xl">
            <Image
              src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85"
              alt="Freshly prepared food"
              width={700}
              height={500}
              unoptimized
              className="h-72 w-full object-cover md:h-80"
            />
          </div>
        </div>
      </section>

      {/* RESERVATIONS */}
      <StepsSection
        eyebrow="02 — Table Reservations"
        title="Your Table Is Just a Few Clicks Away."
        description="Plan your next dining experience without the hassle of calling around. Reserve your preferred restaurant with ease."
        steps={reservationSteps}
      />

      {/* RESERVATION BANNER */}
      <section className="bg-[#fff8f2] px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=85"
              alt="Beautiful restaurant dining experience"
              width={900}
              height={650}
              unoptimized
              className="h-[350px] w-full object-cover sm:h-[420px]"
            />
          </div>

          <div>
            <span className="font-bold uppercase tracking-widest text-orange-500">
              Plan Your Visit
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
              Great Food Deserves a Great Table.
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Make your next dining experience stress-free. Find restaurants,
              check available reservation times, and book your table before you
              arrive.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-4">
                <CalendarCheck className="shrink-0 text-orange-500" />
                <div>
                  <h3 className="font-bold text-gray-900">Flexible Booking</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Choose your preferred date and time.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Users className="shrink-0 text-orange-500" />
                <div>
                  <h3 className="font-bold text-gray-900">
                    Choose Your Party Size
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Reserve a table for yourself, friends, or family.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Smartphone className="shrink-0 text-orange-500" />
                <div>
                  <h3 className="font-bold text-gray-900">
                    Convenient Reservations
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Keep track of your bookings in one place.
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/reservations"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white transition hover:bg-orange-600"
            >
              Reserve Your Table
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Why Choose Us"
            title="A Better Way to Enjoy Food"
            description="Everything you need for a convenient and enjoyable restaurant experience."
          />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-gray-100 p-7 transition hover:border-orange-200 hover:shadow-lg"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            eyebrow="FAQs"
            title="Frequently Asked Questions"
            description="Have questions? Here are some answers to help you get started."
          />

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between gap-4 p-6 text-left"
                >
                  <span className="font-semibold text-gray-900">
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-orange-500 transition-transform ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openFaq === index && (
                  <div className="border-t border-gray-100 px-6 pb-6 pt-4 text-sm leading-7 text-gray-500">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-5xl rounded-[2rem] bg-gray-900 px-7 py-16 text-center text-white sm:px-14">
          <span className="text-sm font-semibold uppercase tracking-widest text-orange-400">
            Let's Get Started
          </span>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold sm:text-5xl">
            Ready to Enjoy Something Delicious?
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-gray-400">
            Discover great restaurants, order your favorite meals, and reserve
            your next dining experience today.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/allBusiness"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-4 font-semibold text-white transition hover:bg-orange-600"
            >
              Explore Restaurants
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/reservation"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-700 px-7 py-4 font-semibold text-white transition hover:bg-gray-800"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
