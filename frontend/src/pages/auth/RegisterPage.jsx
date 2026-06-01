import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, UserPlus, ShieldCheck, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { registerUser } from "../../api/authApi";

const RegisterPage = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);

  const password = watch("password");

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB.");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const removeImage = () => {
    setFile(null);
    setPreview(null);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      formData.append("phone", data.phone);
      formData.append("password", data.password);
      if (file) formData.append("profilePicture", file);

      await registerUser(formData);
      toast.success("Registration submitted! Await admin approval.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-950 flex items-center justify-center p-4 py-10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-[fadeIn_0.4s_ease-in-out]">
        <div className="bg-indigo-950/60 backdrop-blur-xl border border-indigo-800/50 rounded-2xl p-8 shadow-2xl shadow-indigo-900/50">
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/20">
              <UserPlus className="h-7 w-7 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-indigo-400 text-sm mt-1 text-center">
              Register and wait for admin approval
            </p>
          </div>

          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center mb-6">
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="preview"
                  className="h-24 w-24 rounded-full object-cover border-2 border-indigo-500"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  id="remove-avatar"
                  className="absolute -top-1 -right-1 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-400 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="profile-picture-input"
                id="upload-avatar-label"
                className="h-24 w-24 rounded-full bg-indigo-900/60 border-2 border-dashed border-indigo-600 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors group"
              >
                <Upload className="h-6 w-6 text-indigo-500 group-hover:text-indigo-300 transition-colors" />
                <span className="text-indigo-500 text-[10px] mt-1 group-hover:text-indigo-300">Upload Photo</span>
              </label>
            )}
            <input
              id="profile-picture-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <p className="text-indigo-500 text-xs mt-2">Optional · Max 5MB</p>
          </div>

          <form id="register-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-indigo-300 text-sm font-medium mb-1.5">Full Name</label>
              <input
                id="register-name"
                type="text"
                placeholder="John Doe"
                className={`w-full bg-indigo-900/50 border ${errors.name ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all`}
                {...register("name", { required: "Full name is required" })}
              />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-indigo-300 text-sm font-medium mb-1.5">Email Address</label>
              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                className={`w-full bg-indigo-900/50 border ${errors.email ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all`}
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
                })}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-indigo-300 text-sm font-medium mb-1.5">Phone Number</label>
              <input
                id="register-phone"
                type="tel"
                placeholder="+91 9876543210"
                className={`w-full bg-indigo-900/50 border ${errors.phone ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all`}
                {...register("phone", { required: "Phone number is required" })}
              />
              {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-indigo-300 text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 characters"
                  className={`w-full bg-indigo-900/50 border ${errors.password ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 pr-12 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all`}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Minimum 6 characters" },
                  })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-200">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-indigo-300 text-sm font-medium mb-1.5">Confirm Password</label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter password"
                  className={`w-full bg-indigo-900/50 border ${errors.confirmPassword ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 pr-12 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all`}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (val) => val === password || "Passwords do not match",
                  })}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-200">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 mt-2"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-indigo-400 text-sm mt-6">
            Already have an account?{" "}
            <Link to="/login" id="go-to-login" className="text-indigo-300 hover:text-white font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
