import { getUserChipColorClasses, getUserName } from "@/lib/users";
import type { User } from "@/types/user";

interface UserChipProps {
  users: User[];
  userId: number | null;
}

export default function UserChip({ users, userId }: UserChipProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getUserChipColorClasses(userId)}`}
    >
      {getUserName(users, userId)}
    </span>
  );
}
