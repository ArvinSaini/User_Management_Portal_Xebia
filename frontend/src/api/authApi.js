import axiosInstance from "./axiosInstance";

export const registerUser = (formData) =>
  axiosInstance.post("/auth/register", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const loginUser = (data) => axiosInstance.post("/auth/login", data);

export const logoutUser = () => axiosInstance.post("/auth/logout");

export const getMe = () => axiosInstance.get("/auth/me");
