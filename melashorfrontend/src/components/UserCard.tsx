import type { UserProfile } from "../types";

type UserCardProps = {
  user: UserProfile;
  isSelectedTimeLineUser: boolean;
  isFollowing: boolean;
  isBusy: boolean;
  onSelectedTimelineUser: (user: UserProfile) => void;
  onToggleFollow: (userId: string) => Promise<void>;
};

export function UserCard({
  user,
  isSelectedTimeLineUser,
  isFollowing,
  isBusy,
  onSelectedTimelineUser,
  onToggleFollow,
}: UserCardProps) {
  return (
    <article className={`user-card ${isSelectedTimeLineUser ? "active" : ""}`}>
      <div>
        <div className="user-heading">
          <h3>{user.name}</h3>
          {user.hotUser ? <span className="heat-badge">Hot</span> : null}
        </div>
        <p className="handle">@{user.handle}</p>
        <p className="bio">{user.profileBio}</p>
      </div>

      <div className="user-card-actions">
        <button
          className="ghost-button"
          type="button"
          onClick={() => onSelectedTimelineUser(user)}
        >
          {isSelectedTimeLineUser ? "viewing" : "Open Feed"}
        </button>
        <button
          className="primary-button"
          type="button"
          disabled={isBusy}
          onClick={() => void onToggleFollow(user.userId)}
        >
          {isBusy ? "Updating ..." : isFollowing ? "Unfollow" : "follow"}
        </button>
      </div>
    </article>
  );
}
