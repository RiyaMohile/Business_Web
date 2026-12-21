"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Loader2,
  ShoppingCart,

} from "lucide-react";

import {
  getNewArrivalProducts,
  searchProducts,
  Product,
} from "../../../services/productApi";


import AddressModal from "../../address/AddressModal";
import LocationUnavailable from "../LocationUnavailable";
import Navbar from "../../Navbar";
import ShopHome, { ShopHomeSkeleton } from "../../home/ShopHome";



// ======================================================
// COMPONENT
// ======================================================

export default function DesktopProductsPage() {
  const router = useRouter();

  // ====================================================
  // PRODUCT STATES
  // ====================================================

  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [searchLoading, setSearchLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [showLoginPopup, setShowLoginPopup] =
  useState(false);

const [selectedProductId, setSelectedProductId] =
  useState<string | null>(null);


  // ====================================================
  // ADDRESS STATES
  // ====================================================

  const [addressId, setAddressId] =
    useState<string | null>(null);

  const [showAddressModal, setShowAddressModal] =
    useState(false);

    const [userCity, setUserCity] = useState("");

    const [serviceAvailable, setServiceAvailable] = useState(true);
const [availableStores, setAvailableStores] = useState(0);


  // ====================================================
  // INITIALIZE
  // ====================================================

  useEffect(() => {
    initializeProducts();
  }, []);

const fetchCityFromCoordinates = async (
  latitude: number,
  longitude: number
) => {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    );

    if (!response.ok) {
      return;
    }

    const data = await response.json();

    const city =
      data?.city ||
      data?.locality ||
      data?.principalSubdivision ||
      "";

    setUserCity(city);
  } catch (error) {
    console.error(
      "FETCH CITY ERROR:",
      error
    );
  }
};
  // ====================================================
  // INITIALIZE PRODUCTS
  // ====================================================

  const initializeProducts = async () => {
    try {
      setLoading(true);
      setCheckingAuth(true);
      setError("");

      const token =
        localStorage.getItem("token");

      // ----------------------------------------------
      // AUTH CHECK
      // ----------------------------------------------

      if (!token) {
        router.replace("/login");
        return;
      }

      setCheckingAuth(false);


      // ----------------------------------------------
      // FETCH ADDRESSES
      // ----------------------------------------------

      const response = await fetch(
        "https://api.thover.in/v1/api/address/",
        {
          method: "GET",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to fetch addresses."
        );
      }

      const data =
        await response.json();

      const addresses =
        data?.data || [];


      // ----------------------------------------------
      // NO ADDRESS
      // ----------------------------------------------

      if (
        !Array.isArray(addresses) ||
        addresses.length === 0
      ) {
        setAddressId(null);
        setShowAddressModal(true);
        return;
      }


      // ----------------------------------------------
      // PRIMARY ADDRESS
      // ----------------------------------------------

      const savedAddressId =
  localStorage.getItem("customerAddressId");

const savedAddressJSON =
  localStorage.getItem("selectedAddress");

let savedAddressFromStorage: any = null;

try {
  savedAddressFromStorage = savedAddressJSON
    ? JSON.parse(savedAddressJSON)
    : null;
} catch {
  localStorage.removeItem("selectedAddress");
}

const selectedAddress =
  addresses.find(
    (address: any) => address._id === savedAddressId
  ) ||
  addresses.find(
    (address: any) =>
      address._id === savedAddressFromStorage?._id
  ) ||
  addresses.find(
    (address: any) => address?.isPrimary === true || address?.isDefault === true
  ) ||
  addresses[0];

        if (!selectedAddress?._id) {
  setShowAddressModal(true);
  return;
}

if (
  selectedAddress?.latitude &&
  selectedAddress?.longitude
) {
  await fetchCityFromCoordinates(
    Number(selectedAddress.latitude),
    Number(selectedAddress.longitude)
  );
}


      // ----------------------------------------------
      // SAVE ADDRESS
      // ----------------------------------------------

      setAddressId(
        selectedAddress._id
      );

      if (!selectedAddress?._id) {
  setAddressId(null);
  setProducts([]);
  setShowAddressModal(true);
  return;
}

setAddressId(selectedAddress._id);

localStorage.setItem(
  "customerAddressId",
  selectedAddress._id
);

localStorage.setItem(
  "selectedAddress",
  JSON.stringify(selectedAddress)
);

      // ----------------------------------------------
      // LOAD PRODUCTS
      // ----------------------------------------------

      await loadProducts(
        selectedAddress._id
      );

    } catch (error: any) {
      console.error(
        "INITIALIZE PRODUCTS ERROR:",
        error
      );

      setError(
        error?.message ||
          "Unable to load products."
      );

      setShowAddressModal(true);

    } finally {
      setLoading(false);
      setCheckingAuth(false);
    }
  };


  // ====================================================
  // LOAD TRENDING PRODUCTS
  // ====================================================

 
const loadProducts = async (customerAddressId: string) => {
  try {
    setLoading(true);
    setError("");
    setProducts([]);

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/loginform");
      return;
    }

   const response = await fetch(
  `https://api.thover.in/v2/api/store/nearby-delivery-posts?addressId=${encodeURIComponent(customerAddressId)}`,
  {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  }
);

    const contentType =
      response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        "API did not return JSON. Check backend route."
      );
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to load nearby posts."
      );
    }

    setServiceAvailable(result.serviceAvailable === true);
    setAvailableStores(result.availableStores ?? 0);

    if (!result.serviceAvailable) {
      setProducts([]);
      return;
    }

    // Extra protection against deleted images
    const filteredPosts = (result.posts || []).map(
      (post: Product) => ({
        ...post,
        media: (post.media || []).filter(
          (image) => image.isDeleted !== true
        ),
      })
    );

    setProducts(filteredPosts);

  } catch (error: any) {
    console.error("NEARBY POSTS ERROR:", error);

    setError(error.message || "Unable to load posts.");
    setProducts([]);
  } finally {
    setLoading(false);
  }
};


  // Reload products whenever Navbar address changes.
useEffect(() => {
  const handleAddressChange = (event: Event) => {
    const customEvent = event as CustomEvent<{
      addressId?: string;
    }>;

    const newAddressId = customEvent.detail?.addressId;

    if (!newAddressId) return;

    console.log(
      "SELECTED ADDRESS CHANGED:",
      newAddressId
    );

    setAddressId(newAddressId);
    setSearch("");
    setProducts([]);

    void loadProducts(newAddressId);
  };

  window.addEventListener(
    "customerAddressChanged",
    handleAddressChange
  );

  return () => {
    window.removeEventListener(
      "customerAddressChanged",
      handleAddressChange
    );
  };
}, []);


  // ====================================================
  // SEARCH PRODUCTS
  // ====================================================

  
const handleSearch = async (value: string) => {
  setSearch(value);

  const searchTerm = value.trim();

  // Empty search: reload products for selected address
  if (!searchTerm) {
    if (addressId) {
      await loadProducts(addressId);
    }
    return;
  }

  // Address is required by the backend
  if (!addressId) {
    setError("Please select a delivery address.");
    return;
  }

  try {
    setSearchLoading(true);
    setError("");

    const response = await searchProducts(
      searchTerm,
      addressId,
      undefined,
      undefined,
      20
    );

    console.log("SEARCH RESPONSE:", response);

    setProducts(response?.data?.posts || []);
  } catch (error: any) {
    console.error(
      "SEARCH ERROR:",
      error.response?.data || error.message
    );

    setError(error.message || "Search failed.");
    setProducts([]);
  } finally {
    setSearchLoading(false);
  }
};



  // ====================================================
  // ADDRESS CREATED
  // ====================================================

  const handleAddressCreated = async (
  newAddressId: string
) => {
  setAddressId(newAddressId);
  setShowAddressModal(false);

  localStorage.setItem(
    "customerAddressId",
    newAddressId
  );

  await loadProducts(newAddressId);
};


  // ====================================================
  // PRODUCT CLICK
  // ====================================================

  const handleProductClick = (
  productId?: string
) => {
  if (!productId) return;

  const token = localStorage.getItem("token");

  if (!token) {
    setSelectedProductId(productId);
    setShowLoginPopup(true);
    return;
  }

  router.push(
    `/products/details?postId=${productId}`
  );
};


  // ====================================================
  // LOADING
  // ====================================================

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F3FF]">
        <div className="flex flex-col items-center gap-3">

          <Loader2
            size={32}
            className="animate-spin text-[#7E22CE]"
          />

          <p className="text-sm text-slate-500">
            Checking account...
          </p>

        </div>
      </main>
    );
  }


  // ====================================================
  // MAIN UI
  // ====================================================

  return (
    <main className="min-h-screen bg-[#F8F3FF]">


      {/* =================================================
          HEADER
      ================================================= */}

     <Navbar
  search={search}
  onSearchChange={handleSearch}
  searchLoading={searchLoading}
  onLocationClick={() => {}}
  city={userCity}
/>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div className="min-h-screen pt-[134px] lg:pt-[100px]">


        <div className="mx-auto max-w-[1400px] px-8 py-6">


          {/* =============================================
              ERROR
          ============================================= */}

          {error && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}


          {/* =============================================
              PRODUCTS GRID
          ============================================= */}

          {loading && products.length === 0 ? (

            <div className="mt-2">
              <ShopHomeSkeleton withBanner={!search.trim()} />
            </div>

          ) : !serviceAvailable && !search.trim() ? (

  <div className="mt-6">
    <LocationUnavailable
      onChangeAddress={() => setShowAddressModal(true)}
    />

    <p className="mt-3 text-center text-sm text-slate-500">
      Our service is not available in your area.
      {availableStores > 0 &&
        ` Only ${availableStores} stores found nearby.`}
    </p>
  </div>

) : products.length === 0 ? (

  search.trim() ? (
    <div className="mt-8 flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-100 bg-white">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F1E7FF]">
          <ShoppingCart size={28} className="text-[#7E22CE]" />
        </div>

        <h3 className="mt-4 text-lg font-semibold text-[#101828]">
          No products found
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Try searching for another product.
        </p>
      </div>
    </div>
  ) : null

) : (

            <div className="mt-2">
              <ShopHome
                products={products}
                searching={search.trim().length > 0}
                onProductClick={(id) => handleProductClick(id)}
              />
            </div>

          )}

        </div>

      </div>

{showLoginPopup && (
  <div
    className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 px-4"
    onClick={() => setShowLoginPopup(false)}
  >
    <div
      className="w-full max-w-[380px] rounded-2xl bg-white p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <h2 className="text-xl font-bold text-[#101828]">
        Login Required
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Please login to view product details.
      </p>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => setShowLoginPopup(false)}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Close
        </button>

        <button
          type="button"
          onClick={() => {
            if (!selectedProductId) return;

            const redirectUrl =
              `/products/details?postId=${selectedProductId}`;

            router.push(
              `/login?redirect=${encodeURIComponent(
                redirectUrl
              )}`
            );
          }}
          className="flex-1 rounded-xl bg-[#6D28D9] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5B21B6]"
        >
          Login
        </button>
      </div>
    </div>
  </div>
)}

      {/* =================================================
          ADDRESS MODAL
      ================================================= */}

      {showAddressModal && (
        <AddressModal
          onSuccess={
            handleAddressCreated
          }
        />
      )}

    </main>
  );
}