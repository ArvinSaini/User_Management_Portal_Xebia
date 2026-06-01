import axiosInstance from "./axiosInstance";

export const getProfile = () => axiosInstance.get("/users/profile");

export const updateProfile = (data) => axiosInstance.put("/users/profile", data);

export const changePassword = (data) => axiosInstance.put("/users/change-password", data);

export const updateProfilePicture = (formData) =>
  axiosInstance.put("/users/profile-picture", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
