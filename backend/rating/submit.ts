import { api } from "encore.dev/api";
import db from "../db";

interface SubmitRatingRequest {
  requestId: number;
  institutionId: number;
  rating: number;
  comment?: string;
}

interface SubmitRatingResponse {
  success: boolean;
  message: string;
}

export const submit = api<SubmitRatingRequest, SubmitRatingResponse>(
  { expose: true, method: "POST", path: "/ratings" },
  async ({ requestId, institutionId, rating, comment }) => {
    if (rating < 1 || rating > 10) {
      return {
        success: false,
        message: "التقييم يجب ان يكون بين 1 و 10",
      };
    }

    await db.exec`
      INSERT INTO ratings (institution_id, request_id, rating, comment)
      VALUES (${institutionId}, ${requestId}, ${rating}, ${comment || null})
      ON CONFLICT (request_id) 
      DO UPDATE SET 
        rating = EXCLUDED.rating,
        comment = EXCLUDED.comment,
        created_at = NOW()
    `;

    return {
      success: true,
      message: "تم تسجيل التقييم بنجاح",
    };
  }
);
