import { useState } from "react";
import { useForm } from "react-hook-form";
import { Upload, Save, Lock, X, Camera } from "lucide-react";
import toast from "react-hot-toast";
import { updateProfile, changePassword, updateProfilePicture } from "../../api/userApi";
import useAuth from "../../hooks/useAuth";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Profile Form
  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone },
  });

  // Password Form
  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors }, watch } = useForm();
  const newPassword = watch("newPassword");

  const [profileLoading, setProfileLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const onProfileSubmit = async (data) => {
    setProfileLoading(true);
    try {
      const res = await updateProfile(data);
      updateUser(res.data.data);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setPwdLoading(true);
    try {
      await changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success("Password changed successfully!");
      resetPwd();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password.");
    } finally {
      setPwdLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) { toast.error("Image files only."); return; }
    if (selected.size > 5 * 1024 * 1024) { toast.error("Max 5MB."); return; }

    setAvatarLoading(true);
    try {
      const formData = new FormData();
      formData.append("profilePicture", selected);
      const res = await updateProfilePicture(formData);
      updateUser(res.data.data);
      toast.success("Profile picture updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Edit Profile" },
    { id: "password", label: "Change Password" },
    { id: "picture", label: "Profile Picture" },
  ];

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Profile" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-xl mx-auto animate-[fadeIn_0.4s_ease-in-out]">
            {/* Avatar Display */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <div className="h-24 w-24 rounded-2xl bg-indigo-800 border-2 border-indigo-500 overflow-hidden">
                  {user?.profilePicture ? (
                    <img src={user.profilePicture} alt="avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-indigo-200 font-bold text-3xl">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <h2 className="text-white font-bold text-xl mt-3">{user?.name}</h2>
              <p className="text-indigo-400 text-sm">{user?.email}</p>
              <span className={`mt-2 px-3 py-1 rounded-full text-xs font-medium border ${
                user?.accountStatus === "Active"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                  : "bg-red-500/20 text-red-300 border-red-500/30"
              }`}>{user?.accountStatus}</span>
            </div>

            {/* Tabs */}
            <div className="flex bg-indigo-900/50 rounded-xl p-1 mb-5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-md"
                      : "text-indigo-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: Edit Profile */}
            {activeTab === "profile" && (
              <div className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-6">
                <form id="profile-form" onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">Full Name</label>
                    <input
                      id="profile-name"
                      type="text"
                      className={`w-full bg-indigo-900/50 border ${profileErrors.name ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-400`}
                      {...regProfile("name", { required: "Name is required" })}
                    />
                    {profileErrors.name && <p className="text-red-400 text-xs mt-1">{profileErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">Phone Number</label>
                    <input
                      id="profile-phone"
                      type="tel"
                      className={`w-full bg-indigo-900/50 border ${profileErrors.phone ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-400`}
                      {...regProfile("phone", { required: "Phone is required" })}
                    />
                    {profileErrors.phone && <p className="text-red-400 text-xs mt-1">{profileErrors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">Email Address</label>
                    <input
                      type="email"
                      value={user?.email}
                      disabled
                      className="w-full bg-indigo-900/30 border border-indigo-800 rounded-xl px-4 py-3 text-indigo-500 cursor-not-allowed"
                    />
                    <p className="text-indigo-600 text-xs mt-1">Email cannot be changed.</p>
                  </div>
                  <button
                    id="save-profile"
                    type="submit"
                    disabled={profileLoading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
                  >
                    {profileLoading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="h-4 w-4" /> Save Changes</>}
                  </button>
                </form>
              </div>
            )}

            {/* Tab: Change Password */}
            {activeTab === "password" && (
              <div className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-6">
                <form id="password-form" onSubmit={handlePwd(onPasswordSubmit)} className="space-y-4">
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">Current Password</label>
                    <input
                      id="current-password"
                      type="password"
                      placeholder="••••••••"
                      className={`w-full bg-indigo-900/50 border ${pwdErrors.currentPassword ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-400`}
                      {...regPwd("currentPassword", { required: "Current password is required" })}
                    />
                    {pwdErrors.currentPassword && <p className="text-red-400 text-xs mt-1">{pwdErrors.currentPassword.message}</p>}
                  </div>
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">New Password</label>
                    <input
                      id="new-password"
                      type="password"
                      placeholder="Min 6 characters"
                      className={`w-full bg-indigo-900/50 border ${pwdErrors.newPassword ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-400`}
                      {...regPwd("newPassword", { required: "New password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                    />
                    {pwdErrors.newPassword && <p className="text-red-400 text-xs mt-1">{pwdErrors.newPassword.message}</p>}
                  </div>
                  <div>
                    <label className="text-indigo-300 text-sm font-medium mb-1.5 block">Confirm New Password</label>
                    <input
                      id="confirm-new-password"
                      type="password"
                      placeholder="Re-enter new password"
                      className={`w-full bg-indigo-900/50 border ${pwdErrors.confirmPassword ? "border-red-500" : "border-indigo-700"} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-400`}
                      {...regPwd("confirmPassword", {
                        required: "Please confirm new password",
                        validate: (val) => val === newPassword || "Passwords do not match",
                      })}
                    />
                    {pwdErrors.confirmPassword && <p className="text-red-400 text-xs mt-1">{pwdErrors.confirmPassword.message}</p>}
                  </div>
                  <button
                    id="change-password-submit"
                    type="submit"
                    disabled={pwdLoading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
                  >
                    {pwdLoading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Lock className="h-4 w-4" /> Change Password</>}
                  </button>
                </form>
              </div>
            )}

            {/* Tab: Profile Picture */}
            {activeTab === "picture" && (
              <div className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-6 flex flex-col items-center">
                <div className="h-32 w-32 rounded-2xl bg-indigo-800 border-2 border-indigo-500 overflow-hidden mb-5">
                  {user?.profilePicture ? (
                    <img src={user.profilePicture} alt="avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-indigo-200 font-bold text-4xl">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <label
                  htmlFor="avatar-upload"
                  id="avatar-upload-label"
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                    avatarLoading
                      ? "bg-indigo-700 text-indigo-400 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"
                  }`}
                >
                  {avatarLoading ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  {avatarLoading ? "Uploading..." : "Upload New Photo"}
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                  disabled={avatarLoading}
                />
                <p className="text-indigo-500 text-xs mt-3">JPEG, PNG, GIF or WebP · Max 5MB</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
