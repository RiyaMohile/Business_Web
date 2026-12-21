"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter,usePathname  } from "next/navigation";

import {
  Search,
  Loader2,
  MapPin,
  UserRound,
  X,
  Camera,
  Phone,
  Heart,
  Package,
  Store as StoreIcon,
  ChevronDown,
  LogOut,
  ShoppingCart,
  Plus,
} from "lucide-react";

import axios from "axios";
import AddressModal from "../components/address/AddressModal";

// ======================================================
// API IMPORTS
// Change these paths according to your project structure
// ======================================================

import { getUserDetails, logoutUser } from "../services/authApi";
import { getLikedStores,  searchStoreByStoreId, } from "../services/storeApi";
import { getMyCart } from "../services/cartApi";

// ======================================================
// TYPES
// ======================================================

interface UserData {
  _id: string;
  username?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  profilePic?: string;
  profilePicture?: string;
  image?: string;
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
interface UserAddress {
  _id: string;
  name?: string;
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  country?: string;
  pinCode?: string;
  latitude?: number;
  longitude?: number;
  isPrimary?: boolean;
}

interface NavbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchLoading?: boolean;

  city?: string;

  onLocationClick?: () => void;
}

export default function Navbar({
  search,
  onSearchChange,
  searchLoading = false,
  city = "",
  onLocationClick,
}: NavbarProps) {
  const router = useRouter();
const pathname = usePathname();

  // Lift the header with a soft shadow once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      // Thin gradient bar at the top grows as the page scrolls.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progressRef.current?.style.setProperty("transform", `scaleX(${ratio})`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ======================================================
  // ACCOUNT STATES
  // ======================================================

  const [profileOpen, setProfileOpen] = useState(false);

  const [accountUser, setAccountUser] =
    useState<UserData | null>(null);

  const [accountLoading, setAccountLoading] =
    useState(false);

  const [likedStores, setLikedStores] =
    useState<LikedStore[]>([]);

  const [likedStoresLoading, setLikedStoresLoading] =
    useState(false);

  const [likedStoresOpen, setLikedStoresOpen] =
    useState(false);

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);

  const [logoutLoading, setLogoutLoading] =
    useState(false);
    const [cartCount, setCartCount] = useState(0);

    const [showAddressModal, setShowAddressModal] =
  useState(false);

const [showAddAddress, setShowAddAddress] =
  useState(false);

const [addresses, setAddresses] =
  useState<UserAddress[]>([]);

const [loadingAddresses, setLoadingAddresses] =
  useState(false);

const [selectedAddressId, setSelectedAddressId] =
  useState<string | null>(null);

  const [selectedAddress, setSelectedAddress] =
  useState<UserAddress | null>(null);


  const [storeSearchLoading, setStoreSearchLoading] =
  useState(false);

    useEffect(() => {
  const savedAddress = localStorage.getItem("selectedAddress");

  if (savedAddress) {
    try {
      const address: UserAddress = JSON.parse(savedAddress);

      setSelectedAddress(address);
      setSelectedAddressId(address._id);
      localStorage.setItem("customerAddressId", address._id);
    } catch (error) {
      console.error("SAVED ADDRESS PARSE ERROR:", error);
      localStorage.removeItem("selectedAddress");
    }
  }
}, []);

  // ======================================================
  // FETCH USER
  // ======================================================

  const fetchCurrentUser = async () => {
    try {
      setAccountLoading(true);

      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      if (!token || !userId) {
        router.push("/login");
        return;
      }

      const response = await getUserDetails(userId);

      if (!response?.success || !response?.user) {
        throw new Error(
          response?.message ||
            "Unable to fetch user details."
        );
      }

      const user = response.user;

      setAccountUser({
        _id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        profilePic: user.profilePic,
        profilePicture: user.profilePicture,
        image: user.image,
      });

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );
    } catch (error: any) {
      console.error(
        "FETCH USER ERROR:",
        error
      );

      if (
        error?.response?.status === 401 ||
        error?.response?.status === 403
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("user");

        router.push("/login");
      }
    } finally {
      setAccountLoading(false);
    }
  };

  const handleStoreIdSearch = async () => {
  const storeId = search.trim();

  // Only search when the input contains an 8-digit Store ID.
  if (!/^\d{8}$/.test(storeId)) {
    return;
  }

  try {
    setStoreSearchLoading(true);

    const response = await searchStoreByStoreId(storeId);

    if (response?.success && response?.data) {
      router.push(
        `/store?storeId=${encodeURIComponent(storeId)}`
      );
    } else {
      alert("Store not found.");
    }
  } catch (error: any) {
    alert(
      error?.response?.data?.message ||
        "Unable to find this store."
    );
  } finally {
    setStoreSearchLoading(false);
  }
};

useEffect(() => {
  const storeId = search.trim();

  // Sirf 8-digit numeric Store ID par search karo
  if (!/^\d{8}$/.test(storeId)) return;

  const timer = setTimeout(() => {
    void handleStoreIdSearch();
  }, 300);

  return () => clearTimeout(timer);
}, [search]);

  // ======================================================
  // FETCH LIKED STORES
  // ======================================================

  const fetchLikedStores = async () => {
    try {
      setLikedStoresLoading(true);

      const response = await getLikedStores();

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to fetch liked stores."
        );
      }

      setLikedStores(
        response.data || []
      );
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
      }
    } finally {
      setLikedStoresLoading(false);
    }
  };

  // ======================================================
  // PROFILE CLICK
  // ======================================================

  const handleProfileClick = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setProfileOpen(true);
    setLikedStoresOpen(false);

    await Promise.all([
      fetchCurrentUser(),
      fetchLikedStores(),
    ]);
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      await logoutUser();

      setProfileOpen(false);
      setShowLogoutModal(false);

      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("user");

      router.replace("/login");
    } catch (error) {
      console.error(
        "LOGOUT ERROR:",
        error
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  const fetchCartCount = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      setCartCount(0);
      return;
    }

    // Fetch all active carts of logged-in user
    const response = await getMyCart();

    const carts = response?.carts || [];

    // Calculate total product quantity from all stores
    const count = carts.reduce(
      (total: number, cart: any) => {
        const cartQuantity = (cart.posts || []).reduce(
          (sum: number, item: any) => {
            return sum + Number(item.quantity || 0);
          },
          0
        );

        return total + cartQuantity;
      },
      0
    );

    setCartCount(count);

    console.log("CART COUNT:", count);
    console.log("ALL USER CARTS:", carts);

  } catch (error: any) {
    console.error(
      "FETCH CART COUNT ERROR:",
      error?.response?.data || error.message
    );

    setCartCount(0);
  }
};
useEffect(() => {
  fetchCartCount();
}, [pathname]);

const fetchAddresses = async () => {
  try {
    setLoadingAddresses(true);

    const token =
      localStorage.getItem("token");

    if (!token) {
      return;
    }

    const response = await axios.get(
      "https://api.thover.in/v1/api/address/",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const addressList =
      response.data?.data || [];

    const list = Array.isArray(addressList)
      ? addressList
      : [];

    setAddresses(list);

    // Agar already koi address select hai,
// to usi ko selected rakho.
// Sirf first time mein primary address use karo.
const savedAddress =
  localStorage.getItem("selectedAddress");
  

if (!savedAddress) {
  const primaryAddress = list.find(
    (address: UserAddress) =>
      address.isPrimary
  );

  if (primaryAddress) {
    setSelectedAddressId(
      primaryAddress._id
    );

    setSelectedAddress(
      primaryAddress
    );

    localStorage.setItem(
      "selectedAddress",
      JSON.stringify(primaryAddress)
    );
    localStorage.setItem(
  "customerAddressId",
  primaryAddress._id
);
  }
}

  } catch (error: any) {
    console.error(
      "GET ADDRESSES ERROR:",
      error.response?.data ||
        error.message
    );
  } finally {
    setLoadingAddresses(false);
  }
};

const handleLocationClick = async () => {
  setShowAddressModal(true);

  await fetchAddresses();
};
const handleAddNewAddress = () => {
  setShowAddressModal(false);
  setShowAddAddress(true);
};



const handleSelectAddress = (address: UserAddress) => {
  if (!address?._id) return;

  setSelectedAddressId(address._id);
  setSelectedAddress(address);

  localStorage.setItem(
    "selectedAddress",
    JSON.stringify(address)
  );

  localStorage.setItem(
    "customerAddressId",
    address._id
  );

  window.dispatchEvent(
    new CustomEvent("customerAddressChanged", {
      detail: { addressId: address._id },
    })
  );

  setShowAddressModal(false);
};



  return (
    <>
      {/* =====================================================
          NAVBAR
      ====================================================== */}

      <header
        className={`fixed left-0 right-0 top-0 z-50 font-[family-name:var(--font-jakarta)] border-b backdrop-blur-xl transition-all duration-500 ${
          scrolled
            ? "border-[#ECE3FB] bg-[#F8F3FF]/85 shadow-[0_10px_30px_-18px_rgba(76,29,149,0.35)]"
            : "border-transparent bg-[#F8F3FF]/95"
        }`}
      >
        {/* SCROLL PROGRESS */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-[#A855F7] via-[#E879F9] to-[#6D28D9]"
          style={{ transform: "scaleX(0)" }}
        />
        {/* TOP ROW */}
        <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[84px] lg:px-10">
          {/* LOGO */}
          <Link href="/products" className="group flex shrink-0 items-center gap-2 lg:gap-3">
            <Image
              src="/icon.png"
              alt="Thover"
              width={44}
              height={44}
              priority
              className="h-8 w-8 rounded-[8px] object-contain transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105 lg:h-11 lg:w-11"
            />
            <span className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1E0B3D] lg:text-[28px]">
              THOVER
            </span>
          </Link>

          {/* DESKTOP SEARCH */}
          <div className="hidden flex-1 justify-center px-8 lg:flex">
            <div className="flex h-[54px] w-full max-w-[720px] items-center rounded-full border border-[#E4D8F7] bg-white px-5 shadow-[0_6px_18px_rgba(76,29,149,0.06)] transition-all duration-300 focus-within:border-[#B794F4] focus-within:shadow-[0_10px_28px_-10px_rgba(126,34,206,0.35)] focus-within:ring-4 focus-within:ring-[#7E22CE]/10">
              <Search size={22} strokeWidth={2} className="shrink-0 text-[#5B4B7A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && /^\d{8}$/.test(search.trim())) {
                    e.preventDefault();
                    void handleStoreIdSearch();
                  }
                }}
                placeholder="Search products, stores, categories or Store ID..."
                className="ml-4 w-full bg-transparent text-[15px] text-[#1E0B3D] outline-none placeholder:text-[#A79CC4]"
              />
              {(searchLoading || storeSearchLoading) && (
                <Loader2 size={20} className="shrink-0 animate-spin text-[#7E22CE]" />
              )}
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* LOCATION */}
            <button
              type="button"
              onClick={handleLocationClick}
              className="flex items-center gap-1.5 rounded-full bg-[#F1E7FF] px-3 py-2 transition duration-300 hover:bg-[#E9DBFF] active:scale-95 sm:gap-2 sm:px-4"
            >
              <MapPin size={18} strokeWidth={2.2} className="shrink-0 fill-[#7E22CE] text-[#F1E7FF]" />
              <span className="block max-w-[80px] truncate text-xs font-semibold text-[#1E0B3D] sm:max-w-[170px] sm:text-sm">
                {/* Mobile: City only */}
                <span className="sm:hidden">{selectedAddress?.city || city || "Location"}</span>
                {/* Desktop: Area + City */}
                <span className="hidden sm:block">
                  {selectedAddress
                    ? `${selectedAddress.area || ""}${selectedAddress.city ? `, ${selectedAddress.city}` : ""}`
                    : city || "Select Location"}
                </span>
              </span>
              <ChevronDown size={16} className="shrink-0 text-[#1E0B3D]" />
            </button>

            {/* CART */}
            <button
              type="button"
              onClick={() => router.push("/cart")}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1E0B3D] transition duration-300 hover:bg-[#F1E7FF] active:scale-90 lg:h-12 lg:w-12"
              aria-label="Cart"
            >
              <ShoppingCart size={24} strokeWidth={1.9} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9333EA] px-1 text-[10px] font-bold text-white ring-2 ring-[#F8F3FF]">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* PROFILE */}
            <button
              type="button"
              onClick={handleProfileClick}
              aria-label="Profile"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1E7FF] text-[#1E0B3D] transition duration-300 hover:bg-[#E9DBFF] active:scale-90 lg:h-12 lg:w-12"
            >
              <UserRound size={22} strokeWidth={1.9} />
            </button>
          </div>
        </div>

        {/* MOBILE SEARCH */}
        <div className="block px-4 pb-3 pt-1 sm:px-6 lg:hidden">
          <div className="flex h-[46px] w-full items-center rounded-full border border-[#E4D8F7] bg-white px-4 shadow-[0_6px_18px_rgba(76,29,149,0.06)] transition-all duration-300 focus-within:border-[#B794F4] focus-within:shadow-[0_10px_28px_-10px_rgba(126,34,206,0.35)] focus-within:ring-4 focus-within:ring-[#7E22CE]/10">
            <Search size={20} strokeWidth={2} className="shrink-0 text-[#5B4B7A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && /^\d{8}$/.test(search.trim())) {
                  e.preventDefault();
                  void handleStoreIdSearch();
                }
              }}
              placeholder="Search products or Store ID..."
              className="ml-3 w-full bg-transparent text-sm text-[#1E0B3D] outline-none placeholder:text-[#A79CC4]"
            />
            {(searchLoading || storeSearchLoading) && (
              <Loader2 size={18} className="shrink-0 animate-spin text-[#7E22CE]" />
            )}
          </div>
        </div>
      </header>


{/* =====================================================
    SAVED ADDRESSES MODAL
===================================================== */}

{showAddressModal && (
  <div
    className="
      fixed
      inset-0
      z-[100]
      flex
      items-center
      justify-center
      bg-black/50
      px-4
    "
    onClick={() => setShowAddressModal(false)}
  >
    <div
      className="
        w-full
        max-w-md
        overflow-hidden
        rounded-3xl
        bg-white
        shadow-2xl
      "
      onClick={(e) => e.stopPropagation()}
    >

      {/* HEADER */}

      <div
        className="
          flex
          items-center
          justify-between
          border-b
          border-slate-100
          px-5
          py-4
        "
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Select Address
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Choose an address to see nearby stores
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddressModal(false)}
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-full
            text-slate-500
            hover:bg-slate-100
          "
        >
          <X size={20} />
        </button>
      </div>

      {/* CONTENT */}

      <div className="max-h-[65vh] overflow-y-auto p-5">

        {loadingAddresses ? (
          <div
            className="
              flex
              flex-col
              items-center
              justify-center
              py-10
            "
          >
            <Loader2
              size={28}
              className="animate-spin text-violet-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading addresses...
            </p>
          </div>

        ) : addresses.length === 0 ? (
          <div className="py-8 text-center">

            <MapPin
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="text-sm font-medium text-slate-700">
              No saved addresses
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Add an address to continue
            </p>

          </div>

        ) : (
          <div className="space-y-3">

            {addresses.map((address) => {
              const isSelected =
                selectedAddressId === address._id;

              return (
                <button
                  key={address._id}
                  type="button"
                  onClick={() =>
                    handleSelectAddress(address)
                  }
                  className={`
                    w-full
                    rounded-2xl
                    border
                    p-4
                    text-left
                    transition
                    ${
                      isSelected
                        ? "border-violet-500 bg-violet-50"
                        : "border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50"
                    }
                  `}
                >
                  <div className="flex gap-3">

                    <div
                      className={`
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        ${
                          isSelected
                            ? "bg-violet-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }
                      `}
                    >
                      <MapPin size={19} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {address.name || "Saved Address"}
                        </p>

                        {address.isPrimary && (
                          <span
                            className="
                              rounded-full
                              bg-green-100
                              px-2
                              py-0.5
                              text-[10px]
                              font-semibold
                              text-green-700
                            "
                          >
                            Primary
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-600">
                        {address.street}
                      </p>

                      <p className="text-sm text-slate-600">
                        {address.area}
                        {address.city
                          ? `, ${address.city}`
                          : ""}
                      </p>

                      {address.pinCode && (
                        <p className="mt-1 text-xs text-slate-400">
                          {address.pinCode}
                        </p>
                      )}

                    </div>
                  </div>
                </button>
              );
            })}

          </div>
        )}

        {/* ADD NEW ADDRESS */}

        <button
          type="button"
          onClick={handleAddNewAddress}
          className="
            mt-4
            flex
            w-full
            items-center
            justify-center
            gap-2
            rounded-2xl
            border-2
            border-dashed
            border-violet-300
            bg-violet-50
            px-4
            py-4
            text-sm
            font-semibold
            text-violet-700
            transition
            hover:bg-violet-100
          "
        >
          <Plus size={19} />
          Add New Address
        </button>

      </div>
    </div>
  </div>
)}

{/* =====================================================
    ADD NEW ADDRESS
===================================================== */}

{showAddAddress && (
  <AddressModal
    onSuccess={async (addressId) => {
      console.log(
        "NEW ADDRESS CREATED:",
        addressId
      );

      await fetchAddresses();

      setShowAddAddress(false);

      setSelectedAddressId(addressId);

      setShowAddressModal(true);
    }}
  />
)}

      {/* =====================================================
          ACCOUNT PANEL
      ====================================================== */}

      {profileOpen && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            bg-black/10
          "
          onClick={() =>
            setProfileOpen(false)
          }
        >
          <div
            className="
              absolute
              right-4
              top-[85px]
              flex
              w-[350px]
              max-w-[calc(100vw-24px)]
              max-h-[calc(100dvh-100px)]
              flex-col
              overflow-hidden
              rounded-2xl
              border
              border-slate-100
              bg-white
              shadow-[0_15px_45px_rgba(16,24,40,0.16)]
              sm:right-6
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            {/* ==========================================
                ACCOUNT HEADER
            ========================================== */}

            <div
              className="
                flex
                shrink-0
                items-center
                justify-between
                border-b
                border-slate-100
                px-5
                py-4
              "
            >
              <div>
                <h2
                  className="
                    text-xl
                    font-bold
                    text-[#101828]
                  "
                >
                  My Account
                </h2>

                <p
                  className="
                    mt-0.5
                    text-xs
                    text-[#7182A6]
                  "
                >
                  Your account information
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setProfileOpen(false)
                }
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-full
                  text-slate-500
                  hover:bg-slate-50
                "
              >
                <X size={20} />
              </button>
            </div>

            {/* ==========================================
                SCROLLABLE CONTENT
            ========================================== */}

            <div
              className="
                min-h-0
                flex-1
                overflow-y-auto
                px-5
                py-5
              "
            >
              {accountLoading ? (
                <div
                  className="
                    flex
                    min-h-[300px]
                    items-center
                    justify-center
                  "
                >
                  <Loader2
                    size={28}
                    className="
                      animate-spin
                      text-[#7E22CE]
                    "
                  />
                </div>
              ) : (
                <>
                  {/* ====================================
                      PROFILE
                  ==================================== */}

                  <div
                    className="
                      flex
                      flex-col
                      items-center
                    "
                  >
                    <div className="relative">
                      <div
                        className="
                          flex
                          h-24
                          w-24
                          items-center
                          justify-center
                          overflow-hidden
                          rounded-full
                          bg-[#F1E7FF]
                          text-3xl
                          font-bold
                          text-[#7E22CE]
                        "
                      >
                        {accountUser?.profilePic ||
                        accountUser?.profilePicture ||
                        accountUser?.image ? (
                          <img
                            src={
                              accountUser.profilePic ||
                              accountUser.profilePicture ||
                              accountUser.image
                            }
                            alt="Profile"
                            className="
                              h-full
                              w-full
                              object-cover
                            "
                          />
                        ) : (
                          accountUser?.name
                            ?.trim()
                            ?.charAt(0)
                            ?.toUpperCase() ||
                          accountUser?.username
                            ?.trim()
                            ?.charAt(0)
                            ?.toUpperCase() ||
                          "U"
                        )}
                      </div>

                      <div
                        className="
                          absolute
                          bottom-0
                          right-[-3px]
                          flex
                          h-8
                          w-8
                          items-center
                          justify-center
                          rounded-full
                          bg-white
                          shadow-sm
                        "
                      >
                        <Camera
                          size={16}
                          className="text-[#101828]"
                        />
                      </div>
                    </div>

                    <h3
                      className="
                        mt-3
                        text-xl
                        font-bold
                        text-[#101828]
                      "
                    >
                      {accountUser?.name ||
                        "Thover User"}
                    </h3>

                    <p
                      className="
                        text-sm
                        text-[#7182A6]
                      "
                    >
                      @
                      {accountUser?.username ||
                        "username"}
                    </p>
                  </div>

                  {/* ====================================
                      ACCOUNT DETAILS
                  ==================================== */}

                  <div
                    className="
                      mt-6
                      space-y-3
                    "
                  >
                    {/* NAME */}

                    <div
                      className="
                        flex
                        items-center
                        gap-4
                        rounded-xl
                        bg-[#F8F9FC]
                        px-4
                        py-3.5
                      "
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-white
                        "
                      >
                        <UserRound
                          size={19}
                          className="text-[#7E22CE]"
                        />
                      </div>

                      <div className="min-w-0">
                        <p
                          className="
                            text-xs
                            text-[#7182A6]
                          "
                        >
                          Name
                        </p>

                        <p
                          className="
                            mt-0.5
                            truncate
                            font-medium
                            text-[#101828]
                          "
                        >
                          {accountUser?.name ||
                            "—"}
                        </p>
                      </div>
                    </div>

                    {/* USERNAME */}

                    <div
                      className="
                        flex
                        items-center
                        gap-4
                        rounded-xl
                        bg-[#F8F9FC]
                        px-4
                        py-3.5
                      "
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-white
                        "
                      >
                        <UserRound
                          size={19}
                          className="text-[#7E22CE]"
                        />
                      </div>

                      <div className="min-w-0">
                        <p
                          className="
                            text-xs
                            text-[#7182A6]
                          "
                        >
                          Username
                        </p>

                        <p
                          className="
                            mt-0.5
                            truncate
                            font-medium
                            text-[#101828]
                          "
                        >
                          {accountUser?.username ||
                            "—"}
                        </p>
                      </div>
                    </div>

                    {/* PHONE */}

                    {accountUser?.phoneNumber && (
                      <div
                        className="
                          flex
                          items-center
                          gap-4
                          rounded-xl
                          bg-[#F8F9FC]
                          px-4
                          py-3.5
                        "
                      >
                        <div
                          className="
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            bg-white
                          "
                        >
                          <Phone
                            size={19}
                            className="text-[#7E22CE]"
                          />
                        </div>

                        <div className="min-w-0">
                          <p
                            className="
                              text-xs
                              text-[#7182A6]
                            "
                          >
                            Phone Number
                          </p>

                          <p
                            className="
                              mt-0.5
                              truncate
                              font-medium
                              text-[#101828]
                            "
                          >
                            {
                              accountUser.phoneNumber
                            }
                          </p>
                        </div>
                      </div>
                    )}

                    {/* EMAIL */}

                    {accountUser?.email && (
                      <div
                        className="
                          flex
                          items-center
                          gap-4
                          rounded-xl
                          bg-[#F8F9FC]
                          px-4
                          py-3.5
                        "
                      >
                        <div
                          className="
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            bg-white
                          "
                        >
                          <span
                            className="
                              text-sm
                              font-bold
                              text-[#7E22CE]
                            "
                          >
                            @
                          </span>
                        </div>

                        <div className="min-w-0">
                          <p
                            className="
                              text-xs
                              text-[#7182A6]
                            "
                          >
                            Email
                          </p>

                          <p
                            className="
                              mt-0.5
                              truncate
                              font-medium
                              text-[#101828]
                            "
                          >
                            {accountUser.email}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ====================================
                      MY ORDERS
                  ==================================== */}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/orders");
                    }}
                    className="
                      mt-6
                      flex
                      w-full
                      items-center
                      justify-between
                      rounded-xl
                      border
                      border-slate-100
                      bg-white
                      p-3
                      text-left
                      transition
                      hover:bg-[#F8F9FC]
                    "
                  >
                    <div className="flex items-center gap-2">
                      <Package
                        size={18}
                        className="text-[#7E22CE]"
                      />

                      <h3 className="text-base font-bold text-[#101828]">
                        My Orders
                      </h3>
                    </div>

                    <span className="text-lg text-[#98A2B3]">
                      ›
                    </span>
                  </button>

                  {/* ====================================
                      LIKED STORES
                  ==================================== */}

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() =>
                        setLikedStoresOpen(
                          (prev) => !prev
                        )
                      }
                      className="
                        flex
                        w-full
                        items-center
                        justify-between
                      "
                    >
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <Heart
                          size={18}
                          className="text-[#E91E63]"
                          fill="#E91E63"
                        />

                        <h3
                          className="
                            text-base
                            font-bold
                            text-[#101828]
                          "
                        >
                          Liked Stores
                        </h3>

                        <span
                          className="
                            text-xs
                            text-[#7182A6]
                          "
                        >
                          {likedStores.length}
                        </span>
                      </div>

                      <ChevronDown
                        size={18}
                        className={`
                          text-[#7182A6]
                          transition-transform
                          ${
                            likedStoresOpen
                              ? "rotate-180"
                              : ""
                          }
                        `}
                      />
                    </button>

                    {likedStoresOpen && (
                      <div className="mt-3 space-y-2">
                        {likedStoresLoading ? (
                          <div
                            className="
                              flex
                              items-center
                              justify-center
                              py-6
                            "
                          >
                            <Loader2
                              size={24}
                              className="
                                animate-spin
                                text-[#7E22CE]
                              "
                            />
                          </div>
                        ) : likedStores.length ===
                          0 ? (
                          <div
                            className="
                              rounded-xl
                              bg-[#F8F9FC]
                              px-4
                              py-6
                              text-center
                            "
                          >
                            <p
                              className="
                                text-sm
                                font-medium
                                text-[#101828]
                              "
                            >
                              No liked stores
                            </p>

                            <p
                              className="
                                mt-1
                                text-xs
                                text-[#7182A6]
                              "
                            >
                              Stores you like will
                              appear here.
                            </p>
                          </div>
                        ) : (
                          likedStores.map(
                            (likedStore) => (
                              <button
                                key={
                                  likedStore._id
                                }
                                type="button"
                                onClick={() => {
                                  setProfileOpen(
                                    false
                                  );

                                  router.push(
                                    `/store?storeId=${likedStore.storeId}`
                                  );
                                }}
                                className="
                                  flex
                                  w-full
                                  items-center
                                  gap-3
                                  rounded-xl
                                  border
                                  border-slate-100
                                  bg-white
                                  p-3
                                  text-left
                                  transition
                                  hover:bg-[#F8F9FC]
                                "
                              >
                                <div
                                  className="
                                    flex
                                    h-11
                                    w-11
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-full
                                    bg-[#F1E7FF]
                                  "
                                >
                                  <StoreIcon
                                    size={20}
                                    className="text-[#7E22CE]"
                                  />
                                </div>

                                <div
                                  className="
                                    min-w-0
                                    flex-1
                                  "
                                >
                                  <p
                                    className="
                                      truncate
                                      text-sm
                                      font-semibold
                                      text-[#101828]
                                    "
                                  >
                                    {
                                      likedStore.storeName
                                    }
                                  </p>

                                  <p
                                    className="
                                      mt-0.5
                                      truncate
                                      text-xs
                                      text-[#7182A6]
                                    "
                                  >
                                    {
                                      likedStore.category
                                    }

                                    {likedStore
                                      .address?.city
                                      ? ` • ${likedStore.address.city}`
                                      : ""}
                                  </p>
                                </div>

                                <span
                                  className="
                                    text-lg
                                    text-[#98A2B3]
                                  "
                                >
                                  ›
                                </span>
                              </button>
                            )
                          )
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* ==========================================
                LOGOUT
            ========================================== */}

            <div
              className="
                shrink-0
                border-t
                border-slate-100
                bg-white
                px-5
                py-4
              "
            >
              <button
                type="button"
                onClick={() =>
                  setShowLogoutModal(true)
                }
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-[#A855F7]
                  to-[#5B21B6]
                  px-4
                  py-3.5
                  text-sm
                  font-semibold
                  text-white
                  shadow-[0_7px_18px_rgba(109,40,217,0.2)]
                  transition
                  hover:-translate-y-0.5
                "
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          LOGOUT CONFIRMATION
      ====================================================== */}

      {showLogoutModal && (
        <div
          className="
            fixed
            inset-0
            z-[1100]
            flex
            items-center
            justify-center
            bg-black/40
            px-4
          "
          onClick={() =>
            setShowLogoutModal(false)
          }
        >
          <div
            className="
              w-full
              max-w-[380px]
              rounded-2xl
              bg-white
              p-6
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <h2
              className="
                text-xl
                font-bold
                text-[#101828]
              "
            >
              Logout
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-slate-500
              "
            >
              Are you sure you want to logout
              from your account?
            </p>

            <div
              className="
                mt-6
                flex
                gap-3
              "
            >
              <button
                type="button"
                onClick={() =>
                  setShowLogoutModal(false)
                }
                disabled={logoutLoading}
                className="
                  flex-1
                  rounded-xl
                  border
                  border-slate-200
                  px-4
                  py-3
                  text-sm
                  font-semibold
                  text-slate-700
                  hover:bg-slate-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="
                  flex-1
                  rounded-xl
                  bg-[#7E22CE]
                  px-4
                  py-3
                  text-sm
                  font-semibold
                  text-white
                  hover:bg-[#5B21B6]
                "
              >
                {logoutLoading ? (
                  <Loader2
                    size={18}
                    className="
                      mx-auto
                      animate-spin
                    "
                  />
                ) : (
                  "Yes, Logout"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}