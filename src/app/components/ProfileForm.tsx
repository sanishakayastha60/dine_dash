"use client";

import { useEffect, useState, useTransition } from "react";
import { BusinessType } from "@/generated/prisma/enums";
import ImageUploader from "@/app/components/ImageUploader";
import { getBusinessInfo } from "@/actions/BusinessInfoAction";
import { updateBusinessInfo } from "@/actions/BusinessInfoAction";
import { Save, Store, X, Pencil, ImageIcon } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-[#E5E7DF] bg-[#FAFAF8] px-4 py-3 text-[#292D23] outline-none transition focus:border-[#788653] focus:ring-2 focus:ring-[#788653]/20 disabled:cursor-not-allowed disabled:bg-[#F5F5F2] disabled:text-gray-600";

const fieldClass = "mb-1.5 block text-sm font-medium text-[#292D23]";

const initialForm = {
  id: "",
  name: "",
  location: "",
  number: "",
  type: "",
  description: "",
  special: "",
};

export default function ProfileForm() {
  const [form, setForm] = useState(initialForm);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [logoImageUrl, setLogoImageUrl] = useState("");
  const [allowDineIn, setAllowDineIn] = useState(false);
  const [allowPickup, setAllowPickup] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [originalData, setOriginalData] = useState<{
    form: typeof initialForm;
    cover: string;
    logo: string;
    dineIn: boolean;
    pickup: boolean;
  } | null>(null);

  useEffect(() => {
    async function fetchBusiness() {
      try {
        const result = await getBusinessInfo();

        if (result.success && result.business) {
          const business = result.business;

          const loadedForm = {
            id: business.id,
            name: business.name || "",
            location: business.address || "",
            number: business.phoneNumber || "",
            type: business.businessType || "",
            description: business.description || "",
            special: business.specialNotice || "",
          };

          setForm(loadedForm);
          setAllowDineIn(business.allowDineIn);
          setAllowPickup(business.allowPickup);
          setCoverImageUrl(business.coverUrl || "");
          setLogoImageUrl(business.logoUrl || "");

          setOriginalData({
            form: loadedForm,
            cover: business.coverUrl || "",
            logo: business.logoUrl || "",
            dineIn: business.allowDineIn,
            pickup: business.allowPickup,
          });
        } else {
          setError(result.message || "Unable to load business information");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load business information");
      } finally {
        setLoading(false);
      }
    }

    fetchBusiness();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleEdit = () => {
    setError("");
    setMessage("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (originalData) {
      setForm(originalData.form);
      setCoverImageUrl(originalData.cover);
      setLogoImageUrl(originalData.logo);
      setAllowDineIn(originalData.dineIn);
      setAllowPickup(originalData.pickup);
    }

    setError("");
    setMessage("");
    setIsEditing(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!allowDineIn && !allowPickup) {
      setError("Please select at least one ordering option.");
      return;
    }

    setError("");
    setMessage("");

    const formData = new FormData(e.currentTarget);

    formData.set("id", form.id);
    formData.set("allowDineIn", String(allowDineIn));
    formData.set("allowPickup", String(allowPickup));
    formData.set("cover", coverImageUrl);
    formData.set("logo", logoImageUrl);

    startTransition(async () => {
      try {
        const result = await updateBusinessInfo(formData);

        if (!result?.success) {
          setError(result?.message || "Failed to update business");
          return;
        }

        setOriginalData({
          form: { ...form },
          cover: coverImageUrl,
          logo: logoImageUrl,
          dineIn: allowDineIn,
          pickup: allowPickup,
        });

        setMessage("Business profile updated successfully!");
        setIsEditing(false);
      } catch (err) {
        console.error(err);
        setError("Something went wrong while updating your profile.");
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAFAF8]">
        <p className="text-sm text-gray-500">Loading business profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] px-4 py-8 md:px-8">
      <div className="mx-auto ">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#292D23] md:text-3xl">
                  Business Profile
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Manage your restaurant information and preferences.
                </p>
              </div>
            </div>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={handleEdit}
              className="flex items-center justify-center gap-2 bg-[#788653] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#657346]"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isPending}
                className="flex items-center gap-2 border border-[#E5E7DF] bg-white px-5 py-3 text-sm font-medium text-[#292D23] transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                form="business-profile-form"
                disabled={isPending}
                className="flex items-center gap-2 bg-[#788653] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#657346] disabled:opacity-50"
              >
                <Save size={16} />
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <form
          id="business-profile-form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <input type="hidden" name="id" value={form.id} />

          {/* Basic Information */}
          <section className="border border-[#E8E9E3] bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 border-b border-[#EEEEEA] pb-4">
              <h2 className="text-lg font-semibold text-[#292D23]">
                Basic Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your business details and contact information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={fieldClass}>Business Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={fieldClass}>Business Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={fieldClass}>Contact Number</label>
                <input
                  name="number"
                  value={form.number}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={fieldClass}>Business Type</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={inputClass}
                >
                  <option value="">Select Business Type</option>
                  {Object.values(BusinessType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={fieldClass}>Brand Description</label>
                <textarea
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={fieldClass}>Special Notice</label>
                <textarea
                  name="specialNotice"
                  rows={4}
                  value={form.special}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Ordering Options */}
          <section className="border border-[#E8E9E3] bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 border-b border-[#EEEEEA] pb-4">
              <h2 className="text-lg font-semibold text-[#292D23]">
                Ordering Options
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Choose how customers can order from your business.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label
                className={`flex items-center gap-4 border p-4 transition ${
                  allowDineIn
                    ? "border-[#788653] bg-[#F4F5EF]"
                    : "border-[#E8E9E3] bg-white"
                } ${isEditing ? "cursor-pointer" : "cursor-default"}`}
              >
                <input
                  type="checkbox"
                  checked={allowDineIn}
                  disabled={!isEditing}
                  onChange={(e) => setAllowDineIn(e.target.checked)}
                  className="h-5 w-5 accent-[#788653]"
                />
                <div>
                  <p className="font-semibold text-[#292D23]">Dine In</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Customers can eat at your restaurant.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-center gap-4 border p-4 transition ${
                  allowPickup
                    ? "border-[#788653] bg-[#F4F5EF]"
                    : "border-[#E8E9E3] bg-white"
                } ${isEditing ? "cursor-pointer" : "cursor-default"}`}
              >
                <input
                  type="checkbox"
                  checked={allowPickup}
                  disabled={!isEditing}
                  onChange={(e) => setAllowPickup(e.target.checked)}
                  className="h-5 w-5 accent-[#788653]"
                />
                <div>
                  <p className="font-semibold text-[#292D23]">Pickup</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Customers can collect their orders.
                  </p>
                </div>
              </label>
            </div>
          </section>

          {/* Images */}
          <section className="border border-[#E8E9E3] bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 border-b border-[#EEEEEA] pb-4">
              <h2 className="text-lg font-semibold text-[#292D23]">
                Business Images
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage your business cover photo and logo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <ImageIcon size={17} className="text-[#788653]" />
                  <label className={fieldClass}>Cover Image</label>
                </div>

                {isEditing && <ImageUploader onUpload={setCoverImageUrl} />}

                {coverImageUrl ? (
                  <img
                    src={coverImageUrl}
                    alt="Business Cover"
                    className="mt-3 h-40 w-full rounded-lg border border-[#E8E9E3] object-cover"
                  />
                ) : (
                  <p className="text-sm text-gray-400">
                    No cover image uploaded.
                  </p>
                )}
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <ImageIcon size={17} className="text-[#788653]" />
                  <label className={fieldClass}>Logo Image</label>
                </div>

                {isEditing && <ImageUploader onUpload={setLogoImageUrl} />}

                {logoImageUrl ? (
                  <img
                    src={logoImageUrl}
                    alt="Business Logo"
                    className="mt-3 h-40 w-40 rounded-lg border border-[#E8E9E3] object-cover"
                  />
                ) : (
                  <p className="text-sm text-gray-400">No logo uploaded.</p>
                )}
              </div>
            </div>
          </section>

          {/* Bottom Save Buttons */}
          {isEditing && (
            <div className="flex justify-end gap-3 pb-8">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isPending}
                className="border border-[#E5E7DF] bg-white px-6 py-3 text-sm font-medium text-[#292D23] hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="flex items-center gap-2 bg-[#788653] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#657346] disabled:opacity-50"
              >
                <Save size={16} />
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
