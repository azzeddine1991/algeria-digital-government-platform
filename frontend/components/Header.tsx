import { Link, useNavigate } from "react-router-dom";
import { Building2, Search, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const navigate = useNavigate();

  return (
    <header className="bg-emerald-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <Button
              variant="secondary"
              onClick={() => navigate("/chat")}
              className="bg-white text-emerald-600 hover:bg-emerald-50"
            >
              <MessageCircle className="ml-2 h-4 w-4" />
              المساعد الذكي
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate("/track")}
              className="bg-white text-emerald-600 hover:bg-emerald-50"
            >
              <Search className="ml-2 h-4 w-4" />
              تتبع الطلب
            </Button>
          </div>

          <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="text-right">
              <h1 className="text-2xl font-bold">منصة الرقمنة</h1>
              <p className="text-sm text-emerald-100">الجمهورية الجزائرية</p>
            </div>
            <Building2 className="h-10 w-10" />
          </Link>
        </div>
      </div>
    </header>
  );
}
