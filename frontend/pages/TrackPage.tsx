import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { ArrowRight, Search, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "../components/Header";
import RatingDialog from "../components/RatingDialog";

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [trackingNumber, setTrackingNumber] = useState(
    searchParams.get("number") || ""
  );
  const [searchedNumber, setSearchedNumber] = useState(
    searchParams.get("number") || ""
  );
  const [showRatingDialog, setShowRatingDialog] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["track", searchedNumber],
    queryFn: async () => {
      if (!searchedNumber) return null;
      const res = await backend.request.track({
        trackingNumber: searchedNumber,
      });
      return res;
    },
    enabled: !!searchedNumber,
  });

  useEffect(() => {
    if (data && data.request.status === "completed") {
      const hasRated = localStorage.getItem(`rated_${data.request.id}`);
      if (!hasRated) {
        setTimeout(() => setShowRatingDialog(true), 500);
      }
    }
  }, [data]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedNumber(trackingNumber);
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return {
          label: "قيد المعالجة",
          icon: Clock,
          color: "bg-yellow-100 text-yellow-800",
        };
      case "processing":
        return {
          label: "قيد الدراسة",
          icon: Clock,
          color: "bg-blue-100 text-blue-800",
        };
      case "approved":
        return {
          label: "تمت الموافقة",
          icon: CheckCircle2,
          color: "bg-green-100 text-green-800",
        };
      case "rejected":
        return {
          label: "مرفوض",
          icon: AlertCircle,
          color: "bg-red-100 text-red-800",
        };
      default:
        return {
          label: status,
          icon: Clock,
          color: "bg-gray-100 text-gray-800",
        };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-6">
          <ArrowRight className="ml-2 h-4 w-4" />
          العودة للرئيسية
        </Button>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-3xl text-right">تتبع الطلب</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="trackingNumber" className="text-right block">
                  أدخل رقم التتبع
                </Label>
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                  <Input
                    id="trackingNumber"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="text-right flex-1"
                    placeholder="DZXXXXXXXXXX"
                  />
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          </div>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="text-center text-red-800">
                <AlertCircle className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-semibold">رقم التتبع غير موجود</p>
                <p className="text-sm mt-2">
                  يرجى التحقق من رقم التتبع والمحاولة مرة أخرى
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {data && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Badge className={getStatusInfo(data.request.status).color}>
                      {getStatusInfo(data.request.status).label}
                    </Badge>
                    {data.request.status === "completed" && (
                      <Button
                        onClick={() => setShowRatingDialog(true)}
                        variant="outline"
                        size="sm"
                        className="block"
                      >
                        قيّم الخدمة
                      </Button>
                    )}
                  </div>
                  <div className="text-right">
                    <CardTitle className="text-2xl mb-1">
                      {data.serviceName}
                    </CardTitle>
                    <p className="text-gray-600">{data.institutionName}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-right">
                  <div>
                    <p className="text-sm text-gray-600">رقم التتبع</p>
                    <p className="font-mono font-semibold">
                      {data.request.trackingNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">تاريخ التقديم</p>
                    <p className="font-semibold">
                      {new Date(data.request.createdAt).toLocaleDateString(
                        "ar-DZ"
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">الاسم</p>
                    <p className="font-semibold">{data.request.citizenName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">رقم الهاتف</p>
                    <p className="font-semibold">{data.request.citizenPhone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-right">سجل التحديثات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.updates.map((update, idx) => {
                    const StatusIcon = getStatusInfo(update.status).icon;
                    return (
                      <div
                        key={update.id}
                        className="flex gap-4 items-start border-r-4 border-emerald-600 pr-4"
                      >
                        <div className="flex-1 text-right">
                          <div className="flex items-center justify-end gap-2 mb-1">
                            <span className="font-semibold">
                              {getStatusInfo(update.status).label}
                            </span>
                            <StatusIcon className="h-5 w-5 text-emerald-600" />
                          </div>
                          <p className="text-gray-700 mb-1">{update.comment}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(update.createdAt).toLocaleString("ar-DZ")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {data && (
          <RatingDialog
            open={showRatingDialog}
            onClose={() => {
              setShowRatingDialog(false);
              localStorage.setItem(`rated_${data.request.id}`, "true");
            }}
            requestId={data.request.id}
            institutionId={data.request.institutionId}
            institutionName={data.institutionName}
          />
        )}
      </main>
    </div>
  );
}
