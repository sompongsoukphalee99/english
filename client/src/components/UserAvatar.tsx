import { useEffect, useState } from "react";
import { User } from "lucide-react";
import type { UserPublic } from "@english/shared";

interface UserAvatarProps {
  user: UserPublic | null;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "h-6 w-6 text-[11px]",
  md: "h-9 w-9 text-sm",
  lg: "h-20 w-20 text-2xl",
};

export function UserAvatar({ user, size = "md" }: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [user?.avatarUrl]);

  const cls = SIZE_CLASSES[size];

  if (user?.avatarUrl && !imgError) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${cls} shrink-0 rounded-full object-cover ring-2 ring-[var(--edge)]`}
      />
    );
  }

  if (user) {
    const initial = (user.displayName || user.email || user.username || "U")
      .trim()
      .charAt(0)
      .toUpperCase();
    return (
      <div
        className={`${cls} flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-white ring-2 ring-[var(--accent-soft)]`}
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      className={`${cls} flex shrink-0 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface-2)] text-[var(--accent)]`}
    >
      <User className={size === "lg" ? "h-8 w-8" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
    </div>
  );
}
