import { api, APIError } from "encore.dev/api";
import db from "../db";
import type { Institution } from "./list";

interface GetInstitutionParams {
  id: number;
}

export interface Service {
  id: number;
  institutionId: number;
  nameAr: string;
  nameFr: string;
  descriptionAr: string;
  descriptionFr: string;
  requiredDocuments: string[];
  processingTime: string;
  createdAt: Date;
}

interface GetInstitutionResponse {
  institution: Institution;
  services: Service[];
}

// الحصول على تفاصيل مؤسسة مع خدماتها
export const get = api<GetInstitutionParams, GetInstitutionResponse>(
  { expose: true, method: "GET", path: "/institutions/:id" },
  async ({ id }) => {
    const instRow = await db.queryRow<any>`
      SELECT * FROM institutions WHERE id = ${id}
    `;

    if (!instRow) {
      throw APIError.notFound("المؤسسة غير موجودة");
    }

    const institution: Institution = {
      id: instRow.id,
      nameAr: instRow.name_ar,
      nameFr: instRow.name_fr,
      descriptionAr: instRow.description_ar,
      descriptionFr: instRow.description_fr,
      category: instRow.category,
      logoUrl: instRow.logo_url,
      address: instRow.address,
      phone: instRow.phone,
      email: instRow.email,
      website: instRow.website,
      createdAt: new Date(instRow.created_at),
    };

    const serviceRows = await db.queryAll<any>`
      SELECT * FROM services WHERE institution_id = ${id} ORDER BY name_ar
    `;

    const services = serviceRows.map((row) => ({
      id: row.id,
      institutionId: row.institution_id,
      nameAr: row.name_ar,
      nameFr: row.name_fr,
      descriptionAr: row.description_ar,
      descriptionFr: row.description_fr,
      requiredDocuments: row.required_documents,
      processingTime: row.processing_time,
      createdAt: new Date(row.created_at),
    }));

    return { institution, services };
  }
);
