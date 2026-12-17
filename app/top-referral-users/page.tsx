
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Users, Trophy, RefreshCw } from "lucide-react";

interface ReferralUser {
  _id: string;
  name?: string;
  username?: string;
  referralCode?: string;
  totalReferrals: number;
}

interface ReferralApiResponse {
  success: boolean;
  count: number;
  topReferrers: ReferralUser[];
}

const API_URL = "https://api.thover.in/v1/api/user";

export default function TopReferralUsersPage() {
  const [users, setUsers] = useState<ReferralUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTopReferrers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/top-referral-users`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const data: ReferralApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Unable to load referral users.");
      }

      // Highest referrals first
      const sortedUsers = [...(data.topReferrers || [])].sort(
        (a, b) => b.totalReferrals - a.totalReferrals
      );

      setUsers(sortedUsers);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchTopReferrers();
  }, []);

  return (
    <main className="min-h-dvh bg-[#F7F5FC] text-slate-900">

      {/* THOVER Header */}
      <header className="w-full bg-white px-4 py-4 text-black shadow-sm sm:px-8 sm:py-5 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">

          {/* THOVER Logo */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Image
              src="/icon.png"
              alt="THOVER logo"
              width={64}
              height={64}
              priority
              className="h-10 w-10 rounded-lg object-contain sm:h-14 sm:w-14"
            />

            <span className="text-2xl font-extrabold tracking-wide text-black sm:text-4xl">
              THOVER
            </span>
          </div>

          {/* Tagline */}
          <p className="text-right text-sm font-medium text-gray-900 sm:text-xl">
            Shop Local{" "}
            <span className="font-bold text-purple-700">
              Shop Better
            </span>
          </p>
        </div>
      </header>

      {/* Main Content */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-12">

        {/* Heading */}
        <div className="mb-8 text-center">

          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Trophy size={26} />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            Referral <span className="text-purple-700">Users</span>
          </h1>

          {/* <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-lg">
            All users who have referred more than 2 people, sorted by highest referrals.
          </p> */}
        </div>

        {/* Summary */}
        {!loading && !error && users.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm sm:p-5">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Users size={23} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Referrers
                </p>

                <p className="text-2xl font-extrabold text-slate-900">
                  {users.length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void fetchTopReferrers()}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-purple-100 bg-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />

            <p className="text-sm font-medium text-slate-500">
              Loading referral users...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm"
          >
            <p className="font-semibold text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void fetchTopReferrers()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && users.length === 0 && (
          <div className="mx-auto rounded-2xl border border-purple-100 bg-white p-8 text-center shadow-sm">
            <Users size={42} className="mx-auto text-purple-500" />

            <h2 className="mt-3 text-xl font-bold text-slate-900">
              No Referral Users Found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              The list will appear when users have referred more than 2 people.
            </p>

            <button
              type="button"
              onClick={() => void fetchTopReferrers()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        )}

        {/* Referral Users Table */}
        {!loading && !error && users.length > 0 && (
          <div className="w-full overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">

                {/* Table Header */}
                <thead className="bg-purple-50">
                  <tr>
                    <th className="px-5 py-4 text-sm font-bold text-slate-700">
                      Rank
                    </th>

                    <th className="px-5 py-4 text-sm font-bold text-slate-700">
                      User Name
                    </th>

                    <th className="px-5 py-4 text-sm font-bold text-slate-700">
                      Username
                    </th>

                    <th className="px-5 py-4 text-sm font-bold text-slate-700">
                      Referral Code
                    </th>

                    <th className="px-5 py-4 text-sm font-bold text-slate-700">
                      Total Referrals
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-slate-100">
                  {users.map((user, index) => (
                    <tr
                      key={user._id}
                      className="transition hover:bg-purple-50/50"
                    >
                      {/* Rank */}
                      <td className="px-5 py-4">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                            index === 0
                              ? "bg-amber-100 text-amber-700"
                              : index === 1
                                ? "bg-slate-100 text-slate-700"
                                : index === 2
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-purple-50 text-purple-700"
                          }`}
                        >
                          {index + 1}
                        </span>
                      </td>

                      {/* Name */}
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {user.name?.trim() || "THOVER User"}
                      </td>

                      {/* Username */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {user.username || "user"}
                      </td>

                      {/* Referral Code */}
                      <td className="px-5 py-4">
                        <span className="inline-block rounded-lg bg-purple-50 px-3 py-1.5 text-sm font-semibold text-purple-700">
                          {user.referralCode || "-"}
                        </span>
                      </td>

                      {/* Total Referrals */}
                      
{/* Total Referrals */}
<td className="px-5 py-4">
  <span className="inline-flex items-center gap-2 font-bold text-purple-700">
    {user.totalReferrals}

    {user.totalReferrals >= 5 && (
      <span
        title="Gift unlocked!"
        className="text-xl"
      >
        🎁
      </span>
    )}
  </span>
</td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {/* Table Footer */}
            <div className="border-t border-purple-100 px-5 py-4 text-sm text-slate-500">
              Showing{" "}
              <strong className="text-purple-700">
                {users.length}
              </strong>{" "}
              referral users
            </div>
          </div>
        )}

      </section>
    </main>
  );
}
