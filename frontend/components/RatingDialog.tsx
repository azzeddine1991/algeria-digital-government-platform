import { useState } from "react";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import backend from "~backend/client";
import { useToast } from "@/components/ui/use-toast";

interface RatingDialogProps {
  open: boolean;
  onClose: () => void;
  requestId: number;
  institutionId: number;
  institutionName: string;
}

export default function RatingDialog({
  open,
  onClose,
  requestId,
  institutionId,
  institutionName,
}: RatingDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار تقييم",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await backend.rating.submit({
        requestId,
        institutionId,
        rating,
        comment: comment || undefined,
      });

      toast({
        title: "نجح",
        description: response.message,
      });

      onClose();
    } catch (error) {
      console.error("Rating submission error:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إرسال التقييم",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right text-2xl">قيّم الخدمة</DialogTitle>
          <DialogDescription className="text-right text-base">
            كيف كانت تجربتك مع {institutionName}؟
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <p className="text-right text-sm font-medium">
              اختر تقييمك (من 1 إلى 10 نجوم)
            </p>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoveredRating || rating)
                        ? rating < 5 || (hoveredRating > 0 && hoveredRating < 5)
                          ? "text-red-500 fill-red-500"
                          : "text-yellow-500 fill-yellow-500"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-center text-lg font-bold">
                {rating}/10
                {rating < 5 && (
                  <span className="text-red-600 mr-2">- مؤسسة راسبة</span>
                )}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-right text-sm font-medium block">
              تعليق (اختياري)
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="شارك تجربتك مع هذه المؤسسة..."
              className="text-right min-h-[100px]"
              dir="rtl"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={rating === 0 || submitting}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
