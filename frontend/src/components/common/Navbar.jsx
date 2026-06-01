import { Bell, Menu } from "lucide-react";
import useAuth from "../../hooks/useAuth";

const Navbar = ({ title = "" }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-indigo-950/80 backdrop-blur-sm border-b border-indigo-800/50 flex items-center justify-between px-6 sticky top-0 z-20">
      <div>
        <h1 className="text-white font-semibold text-lg">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-indigo-500/20 border border-indigo-500/50 overflow-hidden">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="hidden sm:block">
            <p className="text-white text-sm font-medium">{user?.name}</p>
            <p className="text-indigo-400 text-xs">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
