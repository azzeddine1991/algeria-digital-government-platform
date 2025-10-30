import { Star, StarHalf } from "lucide-react";

interface RatingDisplayProps {
  rating: number;
  totalRatings?: number;
  size?: "sm" | "md" | "lg";
}

export default function RatingDisplay({ rating, totalRatings, size = "md" }: RatingDisplayProps) {
  const isFailing = rating < 5;
  const starColor = isFailing ? "text-red-500" : "text-yellow-500";
  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };
  const textSize = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star
          key={`full-${i}`}
          className={`${starColor} ${sizeClasses[size]} fill-current`}
        />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <StarHalf
          key="half"
          className={`${starColor} ${sizeClasses[size]} fill-current`}
        />
      );
    }

    const emptyStars = 10 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star
          key={`empty-${i}`}
          className={`text-gray-300 ${sizeClasses[size]}`}
        />
      );
    }

    return stars;
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">{renderStars()}</div>
      <span className={`${textSize[size]} font-semibold ${isFailing ? "text-red-600" : "text-gray-700"}`}>
        {rating.toFixed(1)}/10
      </span>
      {totalRatings !== undefined && (
        <span className={`${textSize[size]} text-muted-foreground`}>
          ({totalRatings})
        </span>
      )}
    </div>
  );
}
