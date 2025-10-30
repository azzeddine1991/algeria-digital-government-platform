import { api } from "encore.dev/api";
import db from "../db";
import type { InstitutionRating } from "./get_by_institution";

interface GetAllRatingsResponse {
  ratings: InstitutionRating[];
}

export const getAll = api<void, GetAllRatingsResponse>(
  { expose: true, method: "GET", path: "/ratings/all" },
  async () => {
    const results = await db.queryAll<{
      institution_id: number;
      avg_rating: string | null;
      total: string;
    }>`
      SELECT 
        institution_id,
        AVG(rating)::DECIMAL(3,2) as avg_rating,
        COUNT(*)::TEXT as total
      FROM ratings
      GROUP BY institution_id
    `;

    const ratings: InstitutionRating[] = results.map((row) => ({
      institutionId: row.institution_id,
      averageRating: row.avg_rating ? parseFloat(row.avg_rating) : 0,
      totalRatings: parseInt(row.total),
    }));

    return { ratings };
  }
);
