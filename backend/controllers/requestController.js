const asyncHandler = require("express-async-handler");
const RegistrationRequest = require("../models/RegistrationRequest");
const User = require("../models/User");
const { sendSuccess } = require("../utils/apiResponse");
const { logAction } = require("../middleware/auditMiddleware");
const { sendApprovalEmail, sendRejectionEmail } = require("../services/emailService");

/**
 * @desc    Get all registration requests
 * @route   GET /api/requests
 * @access  Admin
 */
const getAllRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { requestStatus: status } : {};

  const requests = await RegistrationRequest.find(filter)
    .populate("userId", "name email phone profilePicture createdAt")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

  sendSuccess(res, 200, "Registration requests fetched.", requests);
});

/**
 * @desc    Get a single registration request by ID
 * @route   GET /api/requests/:id
 * @access  Admin
 */
const getRequestById = asyncHandler(async (req, res) => {
  const request = await RegistrationRequest.findById(req.params.id)
    .populate("userId", "name email phone profilePicture createdAt")
    .populate("reviewedBy", "name email");

  if (!request) {
    res.status(404);
    throw new Error("Registration request not found.");
  }

  sendSuccess(res, 200, "Request fetched.", request);
});

/**
 * @desc    Approve a registration request
 * @route   PATCH /api/requests/:id/approve
 * @access  Admin
 */
const approveRequest = asyncHandler(async (req, res) => {
  const request = await RegistrationRequest.findById(req.params.id).populate("userId");
  if (!request) {
    res.status(404);
    throw new Error("Request not found.");
  }

  request.requestStatus = "Approved";
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  request.remarks = req.body.remarks || "";
  await request.save();

  // Update user approval status
  await User.findByIdAndUpdate(request.userId._id, { approvalStatus: "Approved" });

  await logAction(req, "APPROVE_REQUEST", request.userId._id, `Approved registration for: ${request.userId.email}`);
  await sendApprovalEmail(request.userId.email, request.userId.name);

  sendSuccess(res, 200, "Registration request approved.", request);
});

/**
 * @desc    Reject a registration request
 * @route   PATCH /api/requests/:id/reject
 * @access  Admin
 */
const rejectRequest = asyncHandler(async (req, res) => {
  const request = await RegistrationRequest.findById(req.params.id).populate("userId");
  if (!request) {
    res.status(404);
    throw new Error("Request not found.");
  }

  request.requestStatus = "Rejected";
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  request.remarks = req.body.remarks || "";
  await request.save();

  // Update user approval status
  await User.findByIdAndUpdate(request.userId._id, { approvalStatus: "Rejected" });

  await logAction(req, "REJECT_REQUEST", request.userId._id, `Rejected registration for: ${request.userId.email}`);
  await sendRejectionEmail(request.userId.email, request.userId.name, request.remarks);

  sendSuccess(res, 200, "Registration request rejected.", request);
});

module.exports = { getAllRequests, getRequestById, approveRequest, rejectRequest };
