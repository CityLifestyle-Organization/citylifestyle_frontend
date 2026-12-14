import api from "../api/axios";
import publicApi from "../api/publicApi";

// ---------- Public form (/city-sparkle) - no login ----------
// `formData` is the same multipart FormData the /form page builds.
export const submitPublicSparkleApi = async (formData) => {
  const response = await publicApi.post("/public/sparkle", formData);
  return response.data;
};

// ---------- Admin panel -> Sparkle Inquire ----------
export const getSparkleInquiriesApi = async (params = {}) => {
  const response = await api.get("/sparkle-inquiries", { params });
  return response.data;
};

export const updateSparkleStatusApi = async (id, status) => {
  const response = await api.patch(`/sparkle-inquiries/${id}/status`, { status });
  return response.data;
};

export const deleteSparkleInquiryApi = async (id) => {
  const response = await api.delete(`/sparkle-inquiries/${id}`);
  return response.data;
};
