"use client";
import { removeBookmark } from "@/lib/actions/companion.actions";
import { addBookmark } from "@/lib/actions/companion.actions";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface CompanionCardProps {
  id: string;
  name: string;
  topic: string;
  assistantType: string;
  color: string;
  bookmarked: boolean;
  author_id?: string;
  currentUserId?: string;
}

const CompanionCard = ({
  id,
  name,
  topic,
  assistantType,
  color,
  bookmarked,
  author_id,
  currentUserId,
}: CompanionCardProps) => {
  const pathname = usePathname();
  const handleBookmark = async () => {
    if (bookmarked) {
      await removeBookmark(id, pathname);
    } else {
      await addBookmark(id, pathname);
    }
  };
  return (
    <article className="companion-card" style={{ backgroundColor: color }}>
      <div className="flex justify-between items-center">
        <div className="assistant-type-badge">{assistantType}</div>
        <button className="companion-bookmark" onClick={handleBookmark}>
          <Image
            src={
              bookmarked ? "/icons/bookmark-filled.svg" : "/icons/bookmark.svg"
            }
            alt="bookmark"
            width={12.5}
            height={15}
          />
        </button>
      </div>

      <h2 className="text-2xl font-bold">{name}</h2>
      <p className="text-sm">{topic}</p>
      {/* Removed duration display */}
      {/* <div className="flex items-center gap-2">
        <Image
          src="/icons/clock.svg"
          alt="duration"
          width={13.5}
          height={13.5}
          className="flex-shrink-0"
        />
        <p className="text-sm whitespace-nowrap">{total_duration} min</p>
      </div> */}

      <div className="flex gap-2">
        <Link href={`/companions/${id}`} className="w-full">
          <button className="btn-primary w-full justify-center">
            Launch Assistant
          </button>
        </Link>
        {author_id === currentUserId && (
          <>
            <Link href={`/companions/${id}/edit`} className="w-full flex-1">
              <button className="btn-secondary w-full justify-center">
                Edit
              </button>
            </Link>
            <button className="btn-destructive w-full justify-center flex-1">
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
};

export default CompanionCard;
