import { toast } from "react-toastify";
import { getClientToken } from "./client-token";

export const handleStripePayment = async (artwork, session) => {
  try {
    // Check user session
    if (!session?.user?.id) {
      throw new Error("Please login first!");
    }

    // Check artwork
    if (!artwork?._id && !artwork?.id) {
      throw new Error("Artwork ID not found!");
    }

    // Get authentication token
    const token = await getClientToken();

    console.log("Client Token:", token);
    console.log("Token Type:", typeof token);

    if (!token) {
      throw new Error("Authentication token not found! Please login again.");
    }

    // Request headers
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // Create Stripe checkout session
    const res = await fetch("/api/checkout_sessions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        artworkId: artwork._id || artwork.id,
        title: artwork.title,
        price: Number(artwork.price),
        image: artwork.image || artwork.imageUrl,
        userId: session.user.id,
        artistId: artwork.artistId || "",
      }),
    });

    // Get response
    const result = await res.json();

    // Handle API errors
    if (!res.ok) {
      throw new Error(result.message || "Failed to create payment session");
    }

    // Redirect to Stripe checkout
    if (result.success && result.url) {
      window.location.href = result.url;
      return;
    }

    throw new Error(result.message || "Failed to initiate payment");
  } catch (error) {
    console.error("Payment Error:", error);
    toast.error(error.message || "Something went wrong with payment.");
  }
};
