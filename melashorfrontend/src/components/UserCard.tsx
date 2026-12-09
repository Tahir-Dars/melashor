import type { UserProfile } from "../types";

type UserCardProps = {
  user: UserProfile;
  isSelectedTimeLineUser: boolean;
  isFollowing: boolean;
  isBusy: boolean;
  onSelectedTimelineUser: (user: UserProfile) => void;
  onToggle: (userId: string) => Promise<void>;
};

export function UserCard({
  user,
  isSelectedTimeLineUser,
  isFollowing,
  isBusy,
  onSelectedTimelineUser,
  onToggle,
}: UserCardProps) {
    return(
        <article className={`user-card ${isSelectedTimeLineUser ? 'active':'' }`}></article>
    )
}
