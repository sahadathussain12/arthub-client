
import { getClientToken } from "./client-token";

const BaseURL = process.env.NEXT_PUBLIC_API_URL;

const GetAdminDashboardData = async () => {
  try {
    const token = await getClientToken();

    const res = await fetch(`${BaseURL}/api/admin/dashboard`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to load admin dashboard");
    }

    return result;
  } catch (error) {
    console.error("Admin Dashboard Error:", error);
    return { success: false, message: error.message };
  }
};

const UpdateUserRole = async (userId, role) => {
  try {
    const token = await getClientToken();

    const res = await fetch(`${BaseURL}/api/admin/users/role`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, role }),
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to update user role");
    }

    return result;
  } catch (error) {
    console.error("Update User Role Error:", error);
    return { success: false, message: error.message };
  }
};

const DeleteArtworkByAdmin = async (artworkId) => {
  try {
    const token = await getClientToken();

    const res = await fetch(
      `${BaseURL}/api/admin/artworks/${artworkId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to delete artwork");
    }

    return result;
  } catch (error) {
    console.error("Delete Artwork Error:", error);
    return { success: false, message: error.message };
  }
};

export {
  GetAdminDashboardData,
  UpdateUserRole,
  DeleteArtworkByAdmin,
};
