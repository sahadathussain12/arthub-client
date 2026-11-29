import { authClient } from "@/lib/auth-client";

const BaseURL = process.env.NEXT_PUBLIC_API_URL;

const getAuthHeaders = async () => {
  const { data } = await authClient.token(); // Better Auth থেকে JWT টোকেন নেওয়া হচ্ছে
  const token = data?.token;

  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// ১. অর্ডার হিস্ট্রি আনা

export const GetUserOrders = async (userId) => {
  try {
    if (!userId) {
      throw new Error("User ID is missing");
    }

    const headers = await getAuthHeaders();

    const res = await fetch(
      `${BaseURL}/api/orders?userId=${encodeURIComponent(userId)}`,
      {
        method: "GET",
        headers: {
          ...headers,
        },
        cache: "no-store",
      },
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to fetch orders");
    }

    return result;
  } catch (error) {
    console.error("GetUserOrders Error:", error);
    throw error;
  }
};

// ২. কেনা আর্টওয়ার্ক আনা
export const GetBoughtArtworks = async (userId) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BaseURL}/api/user/bought-artworks?userId=${encodeURIComponent(userId)}`,
      {
        headers,
      },
    );
    console.log(BaseURL, "baseurl");
    const result = await res.json();
    if (!res.ok)
      throw new Error(result.message || "Failed to fetch bought artworks");
    return result;
  } catch (error) {
    console.error("GetBoughtArtworks Error:", error);
    throw error;
  }
};

// src/utils/user.js

export const GetUserSubscription = async (userId) => {
  try {
    if (!userId) {
      throw new Error("User ID is required");
    }

    const headers = await getAuthHeaders();

    const res = await fetch(
      `${BaseURL}/api/user/subscription?userId=${encodeURIComponent(userId)}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      },
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to fetch subscription");
    }

    return result;
  } catch (error) {
    console.error("GetUserSubscription Error:", error);
    throw error;
  }
};

// Create Stripe Subscription Checkout


export const CreateSubscriptionCheckout = async (userId, tier) => {
  try {
    if (!userId || !tier) {
      throw new Error("User ID and tier are required");
    }

    const headers = await getAuthHeaders();

    const res = await fetch(
      `${BaseURL}/api/create-subscription-session`,
      {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, tier }),
        cache: "no-store",
      }
    );

    const result = await res.json();

    if (!res.ok || !result.success) {
      throw new Error(result.message || "Checkout failed");
    }

    if (!result.url) {
      throw new Error("Stripe Checkout URL not found");
    }

    window.location.assign(result.url);

  } catch (error) {
    console.error("CreateSubscriptionCheckout Error:", error);
    throw error;
  }
};


// Update User Subscription (Free Downgrade)
export const UpdateUserSubscription = async (userId, tier) => {
  try {
    if (!userId || !tier) {
      throw new Error("User ID and tier are required");
    }

    if (tier !== "Free") {
      throw new Error("Paid plans must be purchased through Stripe");
    }

    const headers = await getAuthHeaders();

    const res = await fetch(`${BaseURL}/api/user/subscription`, {
      method: "PUT",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, tier }),
      cache: "no-store",
    });

    const result = await res.json();

    if (!res.ok || !result.success) {
      throw new Error(result.message || "Failed to update subscription");
    }

    return result;
  } catch (error) {
    console.error("UpdateUserSubscription Error:", error);
    throw error;
  }
};

// ৫. প্রোফাইল আপডেট করা (টোকেন বাধ্যতামূলক)
export const UpdateUserProfile = async (userId, name) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BaseURL}/api/user/profile`, {
      method: "PATCH",
      headers,

      body: JSON.stringify({ userId, name }),
    });
    const result = await res.json();
    console.log(result, "result");
    if (!res.ok) throw new Error(result.message || "Failed to update profile");
    return result;
  } catch (error) {
    console.error("UpdateUserProfile Error:", error);
    throw error;
  }
};
