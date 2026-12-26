import defaultAvatar from "@/assets/defaultAvatar.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { cn } from "@/shared/lib/utils";

interface UserAvatarProps {
  src?: string;
  alt?: string;
  className?: string;
}

const getInitials = (name?: string): string => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "U";
  }
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
};

export const UserAvatar = ({ src, alt, className }: UserAvatarProps) => {
  return (
    <Avatar className={cn("h-8 w-8", className)}>
      <AvatarImage src={src || defaultAvatar.src} alt={alt || "Avatar"} />
      <AvatarFallback>{getInitials(alt)}</AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
