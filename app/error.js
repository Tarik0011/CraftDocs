"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <h2 className="text-2xl font-semibold text-red-600">
        Something went wrong!
      </h2>
      <p className="mt-2 text-gray-600">{error?.message}</p>

      <div className="mt-4 flex space-x-3">
        <button
          onClick={() => reset()}
          className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          Try again
        </button>
        <button
          onClick={() => (window.location.href = "/")}
          className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
        >
          Go Home
        </button>
      </div>
    </div>
  );
}
