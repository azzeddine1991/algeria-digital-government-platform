import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import backend from "~backend/client";
import { Search, Building2, Phone, Mail, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "../components/Header";
import RatingDisplay from "../components/RatingDisplay";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await backend.institution.listCategories();
      return res.categories;
    },
  });

  const { data: institutions, isLoading } = useQuery({
    queryKey: ["institutions", selectedCategory, search],
    queryFn: async () => {
      const res = await backend.institution.list({
        category: selectedCategory,
        search: search || undefined,
      });
      return res.institutions;
    },
  });

  const { data: ratingsData } = useQuery({
    queryKey: ["ratings"],
    queryFn: async () => {
      const res = await backend.rating.getAll();
      return res.ratings;
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-emerald-900 mb-4">
            منصة الرقمنة الجزائرية
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            جميع مؤسسات الدولة في مكان واحد - سهولة الوصول والتواصل
          </p>

          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="ابحث عن مؤسسة..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10 text-right text-lg h-12"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center mb-8">
            <Button
              variant={!selectedCategory ? "default" : "outline"}
              onClick={() => setSelectedCategory(undefined)}
            >
              الكل
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.name}
                variant={selectedCategory === cat.name ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name} ({cat.count})
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {institutions?.map((institution) => (
              <Link key={institution.id} to={`/institution/${institution.id}`}>
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-emerald-200">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="secondary">{institution.category}</Badge>
                      <Building2 className="h-6 w-6 text-emerald-600" />
                    </div>
                    <CardTitle className="text-right text-xl">
                      {institution.nameAr}
                    </CardTitle>
                    <CardDescription className="text-right text-sm text-gray-500">
                      {institution.nameFr}
                    </CardDescription>
                    <div className="mt-2 flex justify-end">
                      <RatingDisplay
                        rating={ratingsData?.find((r) => r.institutionId === institution.id)?.averageRating || 0}
                        totalRatings={ratingsData?.find((r) => r.institutionId === institution.id)?.totalRatings}
                        size="sm"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-right text-gray-700 mb-4 line-clamp-2">
                      {institution.descriptionAr}
                    </p>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-right">{institution.phone}</span>
                        <Phone className="h-4 w-4" />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-right">{institution.email}</span>
                        <Mail className="h-4 w-4" />
                      </div>
                      {institution.website && (
                        <div className="flex items-center justify-end gap-2 text-emerald-600">
                          <span>زيارة الموقع</span>
                          <ExternalLink className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {!isLoading && institutions?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">لا توجد مؤسسات مطابقة للبحث</p>
          </div>
        )}
      </main>
    </div>
  );
}
