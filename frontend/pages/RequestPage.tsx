import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import backend from "~backend/client";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import Header from "../components/Header";

export default function RequestPage() {
  const { institutionId, serviceId } = useParams<{
    institutionId: string;
    serviceId: string;
  }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    citizenName: "",
    citizenEmail: "",
    citizenPhone: "",
    nationalId: "",
    description: "",
  });

  const { data } = useQuery({
    queryKey: ["institution", institutionId],
    queryFn: async () => {
      const res = await backend.institution.get({ id: Number(institutionId) });
      return res;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await backend.request.create({
        institutionId: Number(institutionId),
        serviceId: Number(serviceId),
        ...formData,
      });
      return res;
    },
    onSuccess: (data) => {
      toast({
        title: "تم تقديم الطلب بنجاح",
        description: `رقم التتبع: ${data.trackingNumber}`,
      });
      navigate(`/track?number=${data.trackingNumber}`);
    },
    onError: (error) => {
      console.error(error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تقديم الطلب. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  const service = data?.services.find((s) => s.id === Number(serviceId));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/institution/${institutionId}`)}
          className="mb-6"
        >
          <ArrowRight className="ml-2 h-4 w-4" />
          العودة
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl text-right">تقديم طلب</CardTitle>
            <CardDescription className="text-right text-lg">
              {service?.nameAr} - {data?.institution.nameAr}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="citizenName" className="text-right block">
                  الاسم الكامل *
                </Label>
                <Input
                  id="citizenName"
                  required
                  value={formData.citizenName}
                  onChange={(e) =>
                    setFormData({ ...formData, citizenName: e.target.value })
                  }
                  className="text-right"
                  placeholder="أدخل اسمك الكامل"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nationalId" className="text-right block">
                  رقم بطاقة التعريف الوطنية *
                </Label>
                <Input
                  id="nationalId"
                  required
                  value={formData.nationalId}
                  onChange={(e) =>
                    setFormData({ ...formData, nationalId: e.target.value })
                  }
                  className="text-right"
                  placeholder="أدخل رقم بطاقة التعريف"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="citizenEmail" className="text-right block">
                  البريد الإلكتروني *
                </Label>
                <Input
                  id="citizenEmail"
                  type="email"
                  required
                  value={formData.citizenEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, citizenEmail: e.target.value })
                  }
                  className="text-right"
                  placeholder="example@email.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="citizenPhone" className="text-right block">
                  رقم الهاتف *
                </Label>
                <Input
                  id="citizenPhone"
                  type="tel"
                  required
                  value={formData.citizenPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, citizenPhone: e.target.value })
                  }
                  className="text-right"
                  placeholder="0555123456"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-right block">
                  تفاصيل الطلب *
                </Label>
                <Textarea
                  id="description"
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="text-right min-h-32"
                  placeholder="أدخل تفاصيل طلبك..."
                />
              </div>

              {service && (
                <div className="bg-emerald-50 p-4 rounded-lg text-right">
                  <h3 className="font-semibold mb-2">الوثائق المطلوبة:</h3>
                  <ul className="space-y-1">
                    {service.requiredDocuments.map((doc, idx) => (
                      <li key={idx} className="text-gray-700 flex items-center justify-end gap-2">
                        <span>{doc}</span>
                        <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-gray-600">
                    مدة المعالجة المتوقعة: {service.processingTime}
                  </p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-lg py-6"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "جاري الإرسال..." : "تقديم الطلب"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
