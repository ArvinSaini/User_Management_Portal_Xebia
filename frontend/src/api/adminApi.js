import axiosInstance from "./axiosInstance";

// Dashboard
export const getDashboardStats = () => axiosInstance.get("/admin/stats");
export const getAuditLogs = (page = 1) => axiosInstance.get(`/admin/audit-logs?page=${page}`);

// Users
export const getAllUsers = (search = "") =>
  axiosInstance.get(`/admin/users${search ? `?search=${search}` : ""}`);
export const editUser = (id, data) => axiosInstance.put(`/admin/users/${id}`, data);
export const activateUser = (id) => axiosInstance.patch(`/admin/users/${id}/activate`);
export const deactivateUser = (id) => axiosInstance.patch(`/admin/users/${id}/deactivate`);
export const deleteUser = (id) => axiosInstance.delete(`/admin/users/${id}`);

// Admins
export const getAllAdmins = () => axiosInstance.get("/admin/admins");
export const createAdmin = (data) => axiosInstance.post("/admin/admins", data);
export const toggleAdminStatus = (id) => axiosInstance.patch(`/admin/admins/${id}/toggle-status`);

// Registration Requests
export const getAllRequests = (status = "") =>
  axiosInstance.get(`/requests${status ? `?status=${status}` : ""}`);
export const getRequestById = (id) => axiosInstance.get(`/requests/${id}`);
export const approveRequest = (id, data) => axiosInstance.patch(`/requests/${id}/approve`, data);
export const rejectRequest = (id, data) => axiosInstance.patch(`/requests/${id}/reject`, data);
