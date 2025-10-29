import { api } from "encore.dev/api";
import db from "../db";

interface Category {
  name: string;
  count: number;
}

interface ListCategoriesResponse {
  categories: Category[];
}

// قائمة فئات المؤسسات مع عدد المؤسسات في كل فئة
export const listCategories = api<void, ListCategoriesResponse>(
  { expose: true, method: "GET", path: "/institutions/categories" },
  async () => {
    const rows = await db.queryAll<any>`
      SELECT category as name, COUNT(*)::int as count
      FROM institutions
      GROUP BY category
      ORDER BY count DESC
    `;

    return { categories: rows };
  }
);
