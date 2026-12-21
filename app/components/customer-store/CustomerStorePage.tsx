"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Store as StoreIcon,
  Heart,
  Share2,
  ChevronDown,
  Loader2,
  X,
  UserRound,
  Phone,
  ShoppingCart,
  Copy,
  Check,
  Package,
  LayoutGrid,
} from "lucide-react";

import {
  createCart,
  addPostToCart,
} from "../../services/cartApi";

import { getStoreDetailsWithProducts, toggleStoreLike, getLikedStores } from "../../services/storeApi";
import AddressModal from "../address/AddressModal";
import Navbar from "../Navbar";
import CategoryIcon from "../home/CategoryIcon";
import Tilt3D from "../home/Tilt3D";
import MobileBottomNav from "../home/MobileBottomNav";
import { Reveal, ShopProductCard, meshBackground } from "../home/ShopHome";
import type { Product as ApiProduct } from "../../services/productApi";

interface Store {
  storeId: string;
  storeName: string;
  category: string;
  phoneNumber?: string | null;
  address?: {
    addressId?: string;
    area?: string;
    city?: string;
  };
}

interface Product {
  _id: string;
  postId: string;
  topic: string;
  description: string;
  media: {
    mediaName: string;
    mediaUrl: string;
    mediaPath: string;
    isDeleted: boolean;
  }[];
  price?: {
    currency?: string;
    amount?: number;
    priceType?: string;
  };
  category?: string;
  color?: string;
  idealFor?: string;
  inventory?: {
    size: string;
    stock: number;
    lastUpdated: string;
  }[];
  totalStock: number;
  status: "public" | "suspended";
  isArchived: boolean;
  reason?: string;
  user: string;
  store: string;
  discount?: {
    title?: string;
    expiry?: string;
    type?: "percentage" | "flat";
    value?: number;
  };
  area?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

/** Lavender shopping bag with sparkles, for empty results. */
function EmptyBagIllustration() {
  return (
    <svg viewBox="0 0 160 120" className="mx-auto h-28 w-36" aria-hidden="true">
      <defs>
        <linearGradient id="empty-bag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3E8FF" />
          <stop offset="1" stopColor="#DDC6FB" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="110" rx="38" ry="5" fill="#7E22CE" opacity="0.08" />
      <path d="M62 44v-8a18 18 0 0136 0v8" stroke="#C4A1F5" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M46 44h68l8 58a8 8 0 01-8 9H46a8 8 0 01-8-9z" fill="url(#empty-bag)" />
      <path d="M32 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#A855F7" className="animate-pulse" />
      <path d="M126 22l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#C084FC" className="animate-pulse" />
      <path d="M134 50l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#D8B4FE" />
      <circle cx="40" cy="70" r="2" fill="#D8B4FE" />
    </svg>
  );
}

/** Circular action button used in the store header. */
function StoreAction({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 sm:h-12 sm:w-12"
    >
      {children}
    </button>
  );
}

interface CustomerStorePageProps {
  storeId: string;
}

interface LikedStore {
  _id: string;
  storeId: string;
  storeName: string;
  category: string;
  status?: "public" | "suspended";
  isOnline?: boolean;
  isVerified?: boolean;
  address?: {
    addressId?: string;
    area?: string;
    city?: string;
  };
}

export default function CustomerStorePage({
  storeId,
}: CustomerStorePageProps) {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState("");

  const [userCity, setUserCity] = useState("");
  const [addressId, setAddressId] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
const [likedStores, setLikedStores] = useState<LikedStore[]>([]);
const [likedStoresLoading, setLikedStoresLoading] = useState(false);
const [selectedCartProduct, setSelectedCartProduct] =
  useState<Product | null>(null);

const [selectedCartSize, setSelectedCartSize] =
  useState("");

const [addingProductId, setAddingProductId] =
  useState<string | null>(null);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  useEffect(() => {
  const token = localStorage.getItem("token");
  setIsLoggedIn(!!token);
}, []);

const [isLiked, setIsLiked] = useState(false);
const [likeLoading, setLikeLoading] = useState(false);
const [likeCount, setLikeCount] = useState(0);
const [idCopied, setIdCopied] = useState(false);

const copyStoreId = async (id: string) => {
  try {
    await navigator.clipboard.writeText(id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 1800);
  } catch {
    // Clipboard blocked: nothing to do.
  }
};

const [deliveryError, setDeliveryError] = useState<{
  title: string;
  message: string;
} | null>(null);

const handleLikeStore = async () => {
  // User logged in nahi hai
  if (!isLoggedIn) {
    sessionStorage.setItem("pendingStoreId", storeId);

    router.push(`/login?storeId=${storeId}`);

    return;
  }

  try {
    setLikeLoading(true);

    const response = await toggleStoreLike(storeId);

    if (!response?.success) {
      throw new Error(
        response?.message || "Unable to update store like"
      );
    }

    setIsLiked(response.data?.liked ?? false);
    setLikeCount(response.data?.likeCount ?? 0);
  } catch (error: any) {
    console.error("LIKE STORE ERROR:", error);

    if (
      error?.response?.status === 401 ||
      error?.response?.status === 403
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("user");

      sessionStorage.setItem("pendingStoreId", storeId);

      router.push(`/login?storeId=${storeId}`);

      return;
    }

    console.error(
      error?.response?.data?.message ||
        error?.message ||
        "Unable to like store"
    );
  } finally {
    setLikeLoading(false);
  }
};

const handleContactStore = () => {
  const phoneNumber = store?.phoneNumber?.trim();

  if (!phoneNumber) {
    alert("Store contact number is not available.");
    return;
  }

  window.location.href = `tel:${phoneNumber}`;
};


const handleProductClick = (productId: string) => {
  const token = localStorage.getItem("token");

  if (!token) {
    setSelectedProductId(productId);
    setShowLoginPopup(true);
    return;
  }

  router.push(`/products/details?postId=${productId}`);
};

// ==========================================
// ADD PRODUCT TO CART
// ==========================================

const addProductToCart = async (
  product: Product,
  size: string
) => {
  if (addingProductId) return;

  const token = localStorage.getItem("token");

  if (!token) {
    setSelectedProductId(product._id);
    setShowLoginPopup(true);
    setSelectedCartProduct(null);
    return;
  }

  const storeId =
    typeof product.store === "string"
      ? product.store
      : (product.store as any)?._id;

  if (!storeId) {
    alert("Store information is missing.");
    return;
  }

  try {
    setAddingProductId(product._id);

    // Save store ID
    const existingStoreIds = JSON.parse(
      localStorage.getItem("cartStoreIds") || "[]"
    );

    if (!existingStoreIds.includes(storeId)) {
      existingStoreIds.push(storeId);

      localStorage.setItem(
        "cartStoreIds",
        JSON.stringify(existingStoreIds)
      );
    }

    localStorage.setItem("cartStoreId", storeId);

    // Create or get existing cart
    const cartResponse = await createCart(storeId);

    const cart = cartResponse?.cart;
    const cartId = cart?._id;

    if (!cartId) {
      throw new Error("Cart ID not found.");
    }

    // Check same product with same size
    const alreadyAdded = Array.isArray(cart?.posts)
      ? cart.posts.some((item: any) => {
          const existingPostId =
            item.postId?._id || item.postId;

          return (
            String(existingPostId) === String(product._id) &&
            String(item.size || "") === String(size || "")
          );
        })
      : false;

    if (alreadyAdded) {
      alert(
        "This product with the selected size is already in your cart."
      );
      setSelectedCartProduct(null);
      return;
    }

    // Add product
    const response = await addPostToCart({
      cartId,
      postId: product._id,
      size,
      quantity: 1,
    });

    console.log("ADD TO CART RESPONSE:", response);

    alert("Product added to cart successfully!");

    setSelectedCartProduct(null);
    setSelectedCartSize("");

  } catch (error: any) {
    console.error("ADD TO CART ERROR:", error);

    alert(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to add product to cart."
    );
  } finally {
    setAddingProductId(null);
  }
};


// ==========================================
// HANDLE ADD TO CART CLICK
// ==========================================

const handleAddToCartClick = (product: Product) => {
  const token = localStorage.getItem("token");

  if (!token) {
    setSelectedProductId(product._id);
    setShowLoginPopup(true);
    return;
  }

  const availableSizes =
    product.inventory?.filter(
      (item) => Number(item.stock) > 0
    ) || [];

  // More than one available size: show popup
  if (availableSizes.length > 1) {
    setSelectedCartProduct(product);
    setSelectedCartSize("");
    return;
  }

  // Only one available size: add directly
  if (availableSizes.length === 1) {
    addProductToCart(
      product,
      availableSizes[0].size
    );
    return;
  }

  // No inventory size rows: use totalStock fallback
  if (Number(product.totalStock) > 0) {
    addProductToCart(product, "");
    return;
  }

  alert("This product is out of stock.");
};



const fetchLikedStores = async () => {
  try {
    setLikedStoresLoading(true);

    const response = await getLikedStores();

    if (!response?.success) {
      throw new Error(
        response?.message || "Unable to fetch liked stores"
      );
    }

    const stores = response.data || [];

    setLikedStores(stores);

    // Check whether current store is liked
    const currentStore = stores.find(
      (likedStore: LikedStore) =>
        likedStore.storeId === storeId
    );

    setIsLiked(!!currentStore);
  } catch (error: any) {
    console.error(
      "FETCH LIKED STORES ERROR:",
      error
    );

    if (
      error?.response?.status === 401 ||
      error?.response?.status === 403
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("user");

      setIsLiked(false);
      setIsLoggedIn(false);
    }
  } finally {
    setLikedStoresLoading(false);
  }
};

const handleShareStore = async () => {
  const storeLink = `https://thover.in/store?storeId=${storeId}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: store?.storeName || "Thover Store",
        text: `Check out this store on Thover`,
        url: storeLink,
      });
    } catch (error) {
      console.log("Share cancelled");
    }
  } else {
    await navigator.clipboard.writeText(storeLink);
    alert("Store link copied!");
  }
};

  // ======================================================
  // CITY FROM ADDRESS COORDINATES
  // ======================================================

  const fetchCityFromCoordinates = async (
    latitude: number,
    longitude: number
  ) => {
    try {
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
      );

      if (!response.ok) return;

      const data = await response.json();

      const city =
        data?.city ||
        data?.locality ||
        data?.principalSubdivision ||
        "";

      setUserCity(city);
    } catch (error) {
      console.error("FETCH CITY ERROR:", error);
    }
  };

  // ======================================================
  // FETCH CUSTOMER ADDRESS
  // ======================================================

  const fetchCustomerAddress = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        sessionStorage.setItem("pendingStoreId", storeId);
        router.replace(`/login?storeId=${storeId}`);
        return false;
      }

      const response = await fetch(
        "https://api.thover.in/v1/api/address/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch addresses.");
      }

      const data = await response.json();
      const addresses = data?.data || [];

      if (!Array.isArray(addresses) || addresses.length === 0) {
        setAddressId(null);
        setShowAddressModal(true);
        return false;
      }

      const selectedAddress =
        addresses.find(
          (address: any) => address?.isPrimary === true
        ) || addresses[0];

      if (!selectedAddress?._id) {
        setAddressId(null);
        setShowAddressModal(true);
        return false;
      }

      setAddressId(selectedAddress._id);

      if (
        selectedAddress?.latitude !== undefined &&
        selectedAddress?.longitude !== undefined
      ) {
        await fetchCityFromCoordinates(
          Number(selectedAddress.latitude),
          Number(selectedAddress.longitude)
        );
      } else if (selectedAddress?.city) {
        setUserCity(selectedAddress.city);
      }

      return true;
    } catch (error) {
      console.error("FETCH CUSTOMER ADDRESS ERROR:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Unable to fetch address."
      );
      setShowAddressModal(true);
      return false;
    }
  };

  // ======================================================
  // FETCH STORE
  // ======================================================

  const fetchStore = async () => {
  try {
    setLoading(true);
    setCheckingAuth(true);
    setError("");

    const response =
      await getStoreDetailsWithProducts(storeId);

    if (!response?.success) {
      throw new Error(
        response?.message || "Store not found"
      );
    }

    const storeData = response.data?.store || null;
    const productData = response.data?.products || [];

    setStore(storeData);
    setProducts(productData);

    await checkStoreAvailability(storeId);

    // Store ka city directly use karo
    if (storeData?.address?.city) {
      setUserCity(storeData.address.city);
    }
  } catch (error: any) {
    console.error("STORE FETCH ERROR:", error);

    setError(
      error?.response?.data?.message ||
        error?.message ||
        "Unable to load store"
    );
  } finally {
    setLoading(false);
    setCheckingAuth(false);
  }
};

  useEffect(() => {
  if (!storeId) {
    setLoading(false);
    setCheckingAuth(false);
    return;
  }

  const token = localStorage.getItem("token");

  setIsLoggedIn(!!token);

  fetchStore();

  if (token) {
    fetchLikedStores();
  }
}, [storeId]);

  // ======================================================
  // ADDRESS CREATED
  // ======================================================

  const handleAddressCreated = async (newAddressId: string) => {
    setAddressId(newAddressId);
    setShowAddressModal(false);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (
        token &&
        newAddressId
      ) {
        const response = await fetch(
          "https://api.thover.in/v1/api/address/",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          const addresses = data?.data || [];

          const selectedAddress =
            addresses.find(
              (address: any) =>
                address?._id === newAddressId
            ) ||
            addresses.find(
              (address: any) =>
                address?.isPrimary === true
            ) ||
            addresses[0];

          if (
            selectedAddress?.latitude !== undefined &&
            selectedAddress?.longitude !== undefined
          ) {
            await fetchCityFromCoordinates(
              Number(selectedAddress.latitude),
              Number(selectedAddress.longitude)
            );
          } else if (selectedAddress?.city) {
            setUserCity(selectedAddress.city);
          }
        }
      }

      const response =
        await getStoreDetailsWithProducts(storeId);

      if (!response?.success) {
        throw new Error(
          response?.message || "Store not found"
        );
      }

      setStore(response.data?.store || null);
      setProducts(response.data?.products || []);
    } catch (error: any) {
      console.error(
        "LOAD STORE AFTER ADDRESS ERROR:",
        error
      );

      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load store"
      );
    }
  };

  // ======================================================
  // SEARCH
  // ======================================================

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  // ======================================================
  // CATEGORIES
  // ======================================================

  const categories = useMemo(() => {
    const categorySet = new Set<string>();

    products.forEach((product) => {
      if (product.category) {
        categorySet.add(product.category);
      }
    });

    return ["All", ...Array.from(categorySet)];
  }, [products]);

  // ======================================================
  // FILTER PRODUCTS
  // ======================================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const name = product.topic || "";

      const matchesSearch = name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);


  const checkStoreAvailability = async (currentStoreId: string) => {
  const token = localStorage.getItem("token");

  // Delivery distance needs a logged-in customer's address.
  if (!token) return;

  const customerAddressId =
    localStorage.getItem("customerAddressId") ||
    localStorage.getItem("addressId");

  if (!customerAddressId) {
    // Keep the existing address flow unchanged.
    return;
  }

  try {
    await fetch(
      "https://api.thover.in/v1/api/store/validate-store-delivery",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          storeId: currentStoreId,
          customerAddressId,
        }),
      }
    );
  } catch (error: any) {
    let errorData: any = {};

    // Read the backend error response.
    try {
      if (error instanceof Response) {
        errorData = await error.json();
      }
    } catch {
      // Keep fallback error messages below.
    }

    if (errorData.code === "STORE_OFFLINE") {
      setDeliveryError({
        title: "Store Currently Offline",
        message:
          errorData.message ||
          "This store is currently offline. Please try another store.",
      });
    } else if (
      errorData.code === "OUT_OF_DELIVERY_RANGE"
    ) {
      setDeliveryError({
        title: "Delivery Not Available",
        message:
          errorData.message ||
          "This store is outside your 20 km delivery range.",
      });
    } else {
      console.error("STORE AVAILABILITY CHECK ERROR:", error);
    }
  }
};

  // ======================================================
  // STORE ID MISSING
  // ======================================================

  if (!storeId) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#F8F3FF]">
        <p className="text-sm text-slate-500">
          Store ID is missing.
        </p>
      </main>
    );
  }

  // ======================================================
  // AUTH CHECK / INITIAL LOADING
  // ======================================================

  if (checkingAuth) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#F8F3FF]">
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

  
  // ======================================================
  // ADDRESS MODAL ONLY
  // ======================================================

  if (showAddressModal && !store) {
    return (
      <main className="min-h-[100dvh] bg-[#F8F3FF]">
        <AddressModal
          onSuccess={handleAddressCreated}
        />
      </main>
    );
  }

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <main className="min-h-[100dvh] bg-[#F8F3FF]">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-6 sm:px-6">
          <div className="shop-shimmer h-[300px] rounded-[32px] sm:h-[340px]" />
          <div className="mt-6 flex gap-2.5">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="shop-shimmer h-9 w-24 rounded-full" />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-[22px] border border-[#ECE3FB] bg-white">
                <div className="shop-shimmer aspect-square" />
                <div className="space-y-2 p-3 sm:p-4">
                  <div className="shop-shimmer h-3.5 w-3/4 rounded-full" />
                  <div className="shop-shimmer h-4 w-1/3 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // ======================================================
  // ERROR
  // ======================================================

  if (error || !store) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#F8F3FF] px-5">
        <div className="text-center">
          <StoreIcon className="mx-auto h-12 w-12 text-[#7E22CE]" />

          <h1 className="mt-4 text-xl font-bold text-[#111827]">
            Store Not Found
          </h1>

          <p className="mt-2 text-sm text-[#7182A6]">
            {error || "This store does not exist."}
          </p>
        </div>
      </main>
    );
  }

  // ======================================================
  // MAIN UI
  // ======================================================

  const location = [store.address?.area, store.address?.city].filter(Boolean).join(", ");

  return (
    <main className="min-h-[100dvh] bg-[#F8F3FF] font-[family-name:var(--font-jakarta)]">
      {isLoggedIn && (
        <Navbar
          search={search}
          onSearchChange={handleSearch}
          searchLoading={false}
          city={userCity}
          onLocationClick={() => {
            setShowAddressModal(true);
          }}
        />
      )}

      <div className={isLoggedIn ? "pb-28 pt-[134px] md:pb-10 lg:pt-[100px]" : "pb-10 pt-3"}>
        <div className="mx-auto w-full max-w-[1240px] px-4 py-4 sm:px-6">
          {/* ========================================
              STORE HEADER
          ======================================== */}
          <section className="shop-fade-up relative overflow-hidden rounded-[32px] border border-[#ECE3FB] bg-white shadow-[0_30px_60px_-34px_rgba(76,29,149,0.55)]">
            {/* Cover */}
            <div className="relative h-[150px] overflow-hidden sm:h-[190px]" style={{ background: meshBackground }}>
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                  maskImage: "radial-gradient(ellipse at 70% 30%, black 10%, transparent 70%)",
                  WebkitMaskImage: "radial-gradient(ellipse at 70% 30%, black 10%, transparent 70%)",
                }}
              />
              {[["62%", "22%", 0, "h-4 w-4"], ["84%", "58%", 900, "h-3 w-3"], ["40%", "48%", 1600, "h-2.5 w-2.5"]].map(
                ([left, top, d, size]) => (
                  <svg
                    key={String(left)}
                    viewBox="0 0 24 24"
                    className={`shop-twinkle absolute text-[#F0ABFC] ${size}`}
                    style={{ left: left as string, top: top as string, "--delay": `${d}ms` } as React.CSSProperties}
                    aria-hidden="true"
                  >
                    <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
                  </svg>
                )
              )}

              {/* Soft wave into the card body */}
              <svg
                className="absolute inset-x-0 -bottom-px h-[calc(46%+2px)] w-full"
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 70 C 260 130, 520 10, 820 60 S 1100 90, 1200 40 L1200 120 L0 120 Z" fill="#FFFFFF" opacity="0.18" />
                <path d="M0 95 C 300 40, 600 120, 900 80 S 1120 70, 1200 90 L1200 120 L0 120 Z" fill="#FFFFFF" />
              </svg>

              {/* Actions */}
              <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 sm:top-6 sm:gap-2.5">
                <StoreAction label="Call store" onClick={handleContactStore} disabled={!store.phoneNumber}>
                  <Phone className="h-5 w-5" />
                </StoreAction>
                <StoreAction label={isLiked ? "Unlike store" : "Like store"} onClick={handleLikeStore} disabled={likeLoading}>
                  {likeLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Heart
                      className={`h-5 w-5 transition-all duration-300 ${
                        isLiked ? "scale-110 fill-[#F472B6] text-[#F472B6]" : ""
                      }`}
                    />
                  )}
                </StoreAction>
                <StoreAction label="Share store" onClick={handleShareStore}>
                  <Share2 className="h-5 w-5" />
                </StoreAction>
              </div>
            </div>

            <div className="relative px-5 pb-6 sm:px-8 sm:pb-7">
              {/* Avatar */}
              <Tilt3D max={20} scale={1.06} className="-mt-16 w-fit rounded-[28px] sm:-mt-20 sm:rounded-[34px]">
              <div className="flex h-[96px] w-[96px] items-center justify-center rounded-[28px] bg-white p-1.5 shadow-[0_18px_36px_-14px_rgba(76,29,149,0.55)] sm:h-[118px] sm:w-[118px] sm:rounded-[34px]">
                <div className="flex h-full w-full items-center justify-center rounded-[22px] bg-gradient-to-br from-[#F5EDFF] to-[#E4D2FD] sm:rounded-[28px]">
                  <span className="tilt-depth flex h-[70%] w-[70%]" style={{ "--depth": "18px" } as React.CSSProperties}>
                    <CategoryIcon name={store.category || ""} className="h-full w-full drop-shadow-[0_10px_14px_rgba(76,29,149,0.3)]" />
                  </span>
                </div>
              </div>
              </Tilt3D>

              <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                  <h1 className="text-[26px] font-extrabold capitalize leading-[1.08] tracking-[-0.035em] text-[#1E0B3D] sm:text-[36px]">
                    {store.storeName}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] sm:text-[13.5px]">
                    {store.category && (
                      <span className="rounded-full bg-gradient-to-r from-[#F3E8FF] to-[#EDE4FF] px-3.5 py-1.5 font-bold text-[#6B21A8] ring-1 ring-[#E4D2FD]">
                        {store.category}
                      </span>
                    )}
                    {location && (
                      <span className="flex items-center gap-1.5 rounded-full bg-[#FAF7FF] px-3.5 py-1.5 font-semibold text-[#5B4B7A] ring-1 ring-[#ECE3FB]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9333EA]" />
                        <span className="truncate">{location}</span>
                      </span>
                    )}
                    {store.storeId && (
                      <button
                        type="button"
                        onClick={() => copyStoreId(store.storeId)}
                        className="flex items-center gap-1.5 rounded-full border border-dashed border-[#CDB5F2] px-3.5 py-1.5 font-bold text-[#5B4B7A] transition hover:border-[#7E22CE] hover:text-[#7E22CE] active:scale-95"
                        title="Copy Store ID"
                      >
                        <span className="text-[#A79CC4]">ID</span> {store.storeId}
                        {idCopied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:flex sm:gap-3">
                  <div className="rounded-[20px] bg-gradient-to-br from-[#FAF7FF] to-[#F1E7FF] px-5 py-3 ring-1 ring-[#ECE3FB] transition-transform duration-300 hover:-translate-y-1 hover:[transform:perspective(600px)_rotateX(8deg)]">
                    <p className="text-[22px] font-extrabold leading-none tracking-[-0.03em] text-[#1E0B3D]">{products.length}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11.5px] font-semibold text-[#7D72A0]">
                      <Package className="h-3.5 w-3.5" /> Products
                    </p>
                  </div>
                  <div className="rounded-[20px] bg-gradient-to-br from-[#FAF7FF] to-[#F1E7FF] px-5 py-3 ring-1 ring-[#ECE3FB] transition-transform duration-300 hover:-translate-y-1 hover:[transform:perspective(600px)_rotateX(8deg)]">
                    <p className="text-[22px] font-extrabold leading-none tracking-[-0.03em] text-[#1E0B3D]">
                      {Math.max(categories.length - 1, 0)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11.5px] font-semibold text-[#7D72A0]">
                      <LayoutGrid className="h-3.5 w-3.5" /> Categories
                    </p>
                  </div>
                  {/* The page only learns the like count after a like/unlike. */}
                  {likeCount > 0 && (
                    <div className="rounded-[20px] bg-gradient-to-br from-[#FFF5FA] to-[#FCE7F3] px-5 py-3 ring-1 ring-[#FBCFE8]">
                      <p className="text-[22px] font-extrabold leading-none tracking-[-0.03em] text-[#1E0B3D]">{likeCount}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11.5px] font-semibold text-[#9D5C86]">
                        <Heart className="h-3.5 w-3.5" /> Likes
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ========================================
              CATEGORY FILTER (sticky under the header)
          ======================================== */}
          <div className="mt-9 flex items-end justify-between gap-3">
            <div>
              <p className="mb-1.5 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.24em] text-[#9333EA] sm:text-[11px]">
                <span className="h-px w-6 bg-gradient-to-r from-[#C4A1F5] to-[#9333EA]" />
                In this store
              </p>
              <h2 className="text-[21px] font-extrabold tracking-[-0.03em] text-[#1E0B3D] sm:text-[28px]">
                {selectedCategory === "All" ? "All Products" : selectedCategory}
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#6E6190] ring-1 ring-[#ECE3FB]">
              {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div
            className={`sticky z-30 -mx-4 mt-4 bg-[#F8F3FF]/85 px-4 py-3 backdrop-blur-xl ${
              isLoggedIn ? "top-[126px] lg:top-[84px]" : "top-0"
            }`}
          >
            <div className="scrollbar-hide flex gap-2 overflow-x-auto [scrollbar-width:none]">
              {categories.map((category, i) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    style={{ "--delay": `${i * 50}ms` } as React.CSSProperties}
                    className={`shop-fade-up flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-bold transition-all duration-300 active:scale-95 sm:text-sm ${
                      active
                        ? "bg-[#1E0B3D] text-white shadow-[0_10px_20px_-10px_rgba(30,11,61,0.7)]"
                        : "border border-[#E4D8F7] bg-white text-[#3B2A63] hover:border-[#B794F4] hover:text-[#7E22CE]"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${
                        active ? "bg-white/15" : "bg-[#F3E8FF]"
                      }`}
                    >
                      {category === "All" ? (
                        <LayoutGrid className="h-4 w-4" />
                      ) : (
                        <CategoryIcon name={category} className="h-5 w-5" />
                      )}
                    </span>
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ========================================
              PRODUCTS
          ======================================== */}
          <section className="mt-3">
            {filteredProducts.length === 0 ? (
              <div className="shop-fade-up rounded-[28px] border border-[#ECE3FB] bg-white py-16 text-center">
                <EmptyBagIllustration />
                <h2 className="mt-4 text-lg font-extrabold text-[#1E0B3D]">No products found</h2>
                <p className="mt-1 text-sm text-[#7D72A0]">Try another search or category.</p>
              </div>
            ) : (
              <div
                key={selectedCategory}
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
              >
                {filteredProducts.map((product, i) => (
                  <Reveal key={product._id} delayMs={(i % 4) * 70} className="h-full">
                    <ShopProductCard
                      product={product as unknown as ApiProduct}
                      onOpen={() => handleProductClick(product._id)}
                      onAdd={() => handleAddToCartClick(product)}
                      adding={addingProductId === product._id}
                    />
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {isLoggedIn && <MobileBottomNav />}

      {/* ==========================================
    SELECT PRODUCT SIZE MODAL
========================================== */}

{selectedCartProduct && (
  <div
    className="fixed inset-0 z-[500] flex items-center justify-center bg-black/50 px-4"
    onClick={() => {
      setSelectedCartProduct(null);
      setSelectedCartSize("");
    }}
  >
    <div
      className="shop-fade-up relative w-full max-w-[380px] rounded-[24px] bg-white p-6 font-[family-name:var(--font-jakarta)] shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* CLOSE BUTTON */}
      <button
        type="button"
        onClick={() => {
          setSelectedCartProduct(null);
          setSelectedCartSize("");
        }}
        className="absolute right-4 top-4 rounded-full p-1 text-gray-500 hover:bg-gray-100"
      >
        <X size={20} />
      </button>

      <h2 className="text-lg font-bold text-[#1E0B3D]">
        Select Size
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Choose your preferred size for{" "}
        <span className="font-semibold text-gray-700">
          {selectedCartProduct.topic}
        </span>
      </p>

      {/* AVAILABLE SIZES */}
      <div className="mt-5 flex flex-wrap gap-3">
        {selectedCartProduct.inventory
          ?.filter((item) => Number(item.stock) > 0)
          .map((item) => (
            <button
              key={item.size}
              type="button"
              onClick={() => setSelectedCartSize(item.size)}
              className={`min-w-12 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                selectedCartSize === item.size
                  ? "border-[#7E22CE] bg-[#7E22CE] text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-[#7E22CE]"
              }`}
            >
              {item.size}

              
            </button>
          ))}
      </div>

      {/* ADD BUTTON */}
      <button
        type="button"
        disabled={!selectedCartSize || addingProductId === selectedCartProduct._id}
        onClick={() =>
          addProductToCart(
            selectedCartProduct,
            selectedCartSize
          )
        }
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#A855F7] to-[#5B21B6] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {addingProductId === selectedCartProduct._id ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Adding...
          </>
        ) : (
          <>
            <ShoppingCart size={17} />
            Add to Cart
          </>
        )}
      </button>
    </div>
  </div>
)}

      {/* =================================================
          ADDRESS MODAL
      ================================================= */}

      {showAddressModal && (
        <AddressModal
          onSuccess={handleAddressCreated}
        />
      )}


      {showLoginPopup && (
  <div
    className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 px-4"
    onClick={() => setShowLoginPopup(false)}
  >
    <div
      className="relative w-full max-w-[380px] rounded-2xl bg-white p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Close */}
      <button
        type="button"
        onClick={() => setShowLoginPopup(false)}
        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
      >
        <X size={20} />
      </button>

      {/* Content */}
      <div className="pt-2 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F1E7FF]">
          <UserRound
            size={28}
            className="text-[#7E22CE]"
          />
        </div>

        <h2 className="mt-4 text-xl font-bold text-[#101828]">
          Login Required
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#7182A6]">
          Please login to view product details.
        </p>

        <button
  type="button"
  onClick={() => {
    if (!selectedProductId) return;

    const redirectUrl =
      `/products/details?postId=${selectedProductId}`;

    router.push(
      `/login?redirect=${encodeURIComponent(redirectUrl)}`
    );
  }}
  className="mt-6 w-full rounded-xl bg-[#7E22CE] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21B6]"
>
  Login
</button>

        <button
          type="button"
          onClick={() => setShowLoginPopup(false)}
          className="mt-3 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}


{deliveryError && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4">
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="store-delivery-title"
      className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
        <X className="h-7 w-7 text-red-500" />
      </div>

      <h2
        id="store-delivery-title"
        className="mt-4 text-center text-xl font-bold text-gray-900"
      >
        {deliveryError.title}
      </h2>

      <p className="mt-2 text-center text-sm leading-6 text-gray-600">
        {deliveryError.message}
      </p>

      <button
        type="button"
        onClick={() => setDeliveryError(null)}
        className="mt-6 w-full rounded-xl bg-[#7E22CE] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21B6]"
      >
        Okay
      </button>
    </div>
  </div>
)}
    </main>
  );
}
