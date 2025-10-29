import { api } from "encore.dev/api";
import db from "../db";

export interface Institution {
  id: number;
  nameAr: string;
  nameFr: string;
  descriptionAr: string;
  descriptionFr: string;
  category: string;
  logoUrl?: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  createdAt: Date;
}

interface ListInstitutionsParams {
  category?: string;
  search?: string;
}

interface ListInstitutionsResponse {
  institutions: Institution[];
}

// قائمة جميع المؤسسات مع إمكانية التصفية والبحث
export const list = api<ListInstitutionsParams, ListInstitutionsResponse>(
  { expose: true, method: "GET", path: "/institutions" },
  async ({ category, search }) => {
    let query = "SELECT * FROM institutions WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (category) {
      query += ` AND category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (search) {
      query += ` AND (name_ar ILIKE $${paramIndex} OR name_fr ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += " ORDER BY name_ar";

    const rows = await db.rawQueryAll<any>(query, ...params);
    const institutions = rows.map((row) => ({
      id: row.id,
      nameAr: row.name_ar,
      nameFr: row.name_fr,
      descriptionAr: row.description_ar,
      descriptionFr: row.description_fr,
      category: row.category,
      logoUrl: row.logo_url,
      address: row.address,
      phone: row.phone,
      email: row.email,
      website: row.website,
      createdAt: new Date(row.created_at),
    }));

    return { institutions };
  }
);
