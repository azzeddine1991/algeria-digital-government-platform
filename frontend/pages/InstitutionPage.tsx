import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { ArrowRight, Phone, Mail, MapPin, ExternalLink, Clock, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "../components/Header";
import RatingDisplay from "../components/RatingDisplay";

export default function InstitutionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["institution", id],
    queryFn: async () => {
      const res = await backend.institution.get({ id: Number(id) });
      return res;
    },
  });

  const { data: rating } = useQuery({
    queryKey: ["rating", id],
    queryFn: async () => {
      const res = await backend.rating.getByInstitution({ institutionId: Number(id) });
      return res;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { institution, services } = data;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowRight className="ml-2 h-4 w-4" />
          العودة للرئيسية
        </Button>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {institution.category}
            </Badge>
          </div>

          <h1 className="text-4xl font-bold text-emerald-900 text-right mb-2">
            {institution.nameAr}
          </h1>
          <p className="text-xl text-gray-600 text-right mb-4">
            {institution.nameFr}
          </p>
          {rating && rating.totalRatings > 0 && (
            <div className="flex justify-end mb-6">
              <RatingDisplay
                rating={rating.averageRating}
                totalRatings={rating.totalRatings}
                size="lg"
              />
            </div>
          )}

          <p className="text-lg text-gray-700 text-right mb-8">
            {institution.descriptionAr}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
            <div className="flex items-center justify-end gap-3 p-4 bg-emerald-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-700">{institution.phone}</p>
                <p className="text-sm text-gray-600">الهاتف</p>
              </div>
              <Phone className="h-6 w-6 text-emerald-600" />
            </div>

            <div className="flex items-center justify-end gap-3 p-4 bg-emerald-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-700">{institution.email}</p>
                <p className="text-sm text-gray-600">البريد الإلكتروني</p>
              </div>
              <Mail className="h-6 w-6 text-emerald-600" />
            </div>

            <div className="flex items-center justify-end gap-3 p-4 bg-emerald-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-700">{institution.address}</p>
                <p className="text-sm text-gray-600">العنوان</p>
              </div>
              <MapPin className="h-6 w-6 text-emerald-600" />
            </div>

            {institution.website && (
              <div className="flex items-center justify-end gap-3 p-4 bg-emerald-50 rounded-lg">
                <div>
                  <a
                    href={institution.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    زيارة الموقع الرسمي
                  </a>
                  <p className="text-sm text-gray-600">الموقع الإلكتروني</p>
                </div>
                <ExternalLink className="h-6 w-6 text-emerald-600" />
              </div>
            )}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-emerald-900 text-right mb-6">
            الخدمات المتاحة
          </h2>

          <div className="grid grid-cols-1 gap-6">
            {services.map((service) => (
              <Card key={service.id} className="border-emerald-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Button
                      onClick={() =>
                        navigate(`/request/${institution.id}/${service.id}`)
                      }
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      تقديم طلب
                    </Button>
                    <div className="text-right flex-1">
                      <CardTitle className="text-2xl mb-2">
                        {service.nameAr}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {service.nameFr}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-right text-gray-700 mb-6">
                    {service.descriptionAr}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-2 mb-3">
                        <h3 className="font-semibold text-gray-900">
                          الوثائق المطلوبة
                        </h3>
                        <FileText className="h-5 w-5 text-emerald-600" />
                      </div>
                      <ul className="space-y-2">
                        {service.requiredDocuments.map((doc, idx) => (
                          <li
                            key={idx}
                            className="text-gray-700 flex items-center justify-end gap-2"
                          >
                            <span>{doc}</span>
                            <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center justify-end gap-2 mb-3">
                        <h3 className="font-semibold text-gray-900">
                          مدة المعالجة
                        </h3>
                        <Clock className="h-5 w-5 text-emerald-600" />
                      </div>
                      <p className="text-lg text-gray-700 bg-emerald-50 p-4 rounded-lg">
                        {service.processingTime}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
