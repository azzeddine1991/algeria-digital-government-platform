import { api, APIError } from "encore.dev/api";
import db from "../db";
import type { Request } from "./create";

interface TrackRequestParams {
  trackingNumber: string;
}

export interface RequestUpdate {
  id: number;
  requestId: number;
  status: string;
  comment: string;
  createdAt: Date;
}

interface TrackRequestResponse {
  request: Request;
  updates: RequestUpdate[];
  institutionName: string;
  serviceName: string;
}

// تتبع حالة الطلب باستخدام رقم التتبع
export const track = api<TrackRequestParams, TrackRequestResponse>(
  { expose: true, method: "GET", path: "/requests/track/:trackingNumber" },
  async ({ trackingNumber }) => {
    const row = await db.queryRow<any>`
      SELECT r.*, i.name_ar as institution_name, s.name_ar as service_name
      FROM requests r
      JOIN institutions i ON r.institution_id = i.id
      JOIN services s ON r.service_id = s.id
      WHERE r.tracking_number = ${trackingNumber}
    `;

    if (!row) {
      throw APIError.notFound("رقم التتبع غير موجود");
    }

    const request: Request = {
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

    const updateRows = await db.queryAll<any>`
      SELECT * FROM request_updates
      WHERE request_id = ${row.id}
      ORDER BY created_at DESC
    `;

    const updates = updateRows.map((u) => ({
      id: u.id,
      requestId: u.request_id,
      status: u.status,
      comment: u.comment,
      createdAt: new Date(u.created_at),
    }));

    return {
      request,
      updates,
      institutionName: row.institution_name,
      serviceName: row.service_name,
    };
  }
);
