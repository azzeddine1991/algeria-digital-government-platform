import { api } from "encore.dev/api";
import db from "../db";

interface CreateRequestParams {
  institutionId: number;
  serviceId: number;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  nationalId: string;
  description: string;
}

export interface Request {
  id: number;
  institutionId: number;
  serviceId: number;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  nationalId: string;
  description: string;
  status: string;
  trackingNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

// إنشاء طلب جديد
export const create = api<CreateRequestParams, Request>(
  { expose: true, method: "POST", path: "/requests" },
  async (params) => {
    const trackingNumber = generateTrackingNumber();

    const row = await db.queryRow<any>`
      INSERT INTO requests (
        institution_id, service_id, citizen_name, citizen_email,
        citizen_phone, national_id, description, tracking_number
      )
      VALUES (
        ${params.institutionId}, ${params.serviceId}, ${params.citizenName},
        ${params.citizenEmail}, ${params.citizenPhone}, ${params.nationalId},
        ${params.description}, ${trackingNumber}
      )
      RETURNING *
    `;

    if (!row) {
      throw new Error("فشل إنشاء الطلب");
    }

    await db.exec`
      INSERT INTO request_updates (request_id, status, comment)
      VALUES (${row.id}, 'pending', 'تم استلام الطلب')
    `;

    return {
      id: row.id,
      institutionId: row.institution_id,
      serviceId: row.service_id,
      citizenName: row.citizen_name,
      citizenEmail: row.citizen_email,
      citizenPhone: row.citizen_phone,
      nationalId: row.national_id,
      description: row.description,
      status: row.status,
      trackingNumber: row.tracking_number,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
);

function generateTrackingNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `DZ${timestamp}${random}`;
}
