import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Home, Bird, Sprout, Shield, Compass } from "lucide-react";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { isStoryInProgress, useSafetyStore } from "@/stores/useSafetyStore";

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { exitStory } = useSafetyStore();
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  const navItems = [
    { path: "/", label: "首页", icon: Home },
    { path: "/messenger", label: "信使鸟", icon: Bird },
    { path: "/farm", label: "农田", icon: Sprout },
    { path: "/safety", label: "安全", icon: Shield },
    { path: "/explore", label: "探索", icon: Compass },
  ];

  const handleNavClick = (path: string, e: React.MouseEvent) => {
    e.preventDefault();

    if (location.pathname === path) return;

    const currentIsSafety = location.pathname === "/safety";
    const inStory = currentIsSafety && isStoryInProgress();

    if (inStory) {
      setPendingPath(path);
      setShowConfirm(true);
    } else {
      navigate(path);
    }
  };

  const handleConfirm = () => {
    if (pendingPath) {
      exitStory();
      navigate(pendingPath);
    }
    setShowConfirm(false);
    setPendingPath(null);
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setPendingPath(null);
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 md:hidden z-50">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNavClick(item.path, e)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                  isActive
                    ? "text-warm-500"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Icon size={22} />
                <span className="text-xs font-medium">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <ConfirmDialog
        open={showConfirm}
        title="确定离开吗？"
        message="当前故事进度将丢失，确定要离开这个故事吗？"
        confirmText="确定离开"
        cancelText="继续阅读"
        icon={<Shield size={32} className="text-sky-500" />}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </>
  );
}
