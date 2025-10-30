import { api } from "encore.dev/api";
import db from "../db";

interface GetInstitutionRatingRequest {
  institutionId: number;
}

export interface InstitutionRating {
  institutionId: number;
  averageRating: number;
  totalRatings: number;
}

export const getByInstitution = api<GetInstitutionRatingRequest, InstitutionRating>(
  { expose: true, method: "GET", path: "/ratings/institution/:institutionId" },
  async ({ institutionId }) => {
    const result = await db.queryRow<{
      avg_rating: string | null;
      total: string;
    }>`
      SELECT 
        AVG(rating)::DECIMAL(3,2) as avg_rating,
        COUNT(*)::TEXT as total
      FROM ratings
      WHERE institution_id = ${institutionId}
    `;

    if (!result) {
      return {
        institutionId,
        averageRating: 0,
        totalRatings: 0,
      };
    }

    return {
      institutionId,
      averageRating: result.avg_rating ? parseFloat(result.avg_rating) : 0,
      totalRatings: parseInt(result.total),
    };
  }
);
