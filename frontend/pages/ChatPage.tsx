import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Phone, Mail, Globe, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import backend from "~backend/client";
import type { AskResponse, RecommendedInstitution } from "~backend/chat/ask";

interface Message {
  role: "user" | "assistant";
  content: string;
  recommendations?: RecommendedInstitution[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "السلام عليكم! أنا مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟ أخبرني عن مشكلتك وسأوجهك للمؤسسة المناسبة.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await backend.chat.ask({
        message: input,
        language,
      });

      const assistantMessage: Message = {
        role: "assistant",
        content: response.reply,
        recommendations: response.recommendations,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: language === "ar"
          ? "عذراً، حدث خطأ. يرجى المحاولة مرة أخرى."
          : "Désolé, une erreur s'est produite. Veuillez réessayer.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 py-8 px-4" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="w-12 h-12 text-emerald-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
              {language === "ar" ? "المساعد الذكي" : "Assistant Intelligent"}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {language === "ar"
              ? "اسأل عن مشكلتك وسنوجهك للمؤسسة المناسبة"
              : "Posez votre question et nous vous orienterons vers l'institution appropriée"}
          </p>
          <div className="flex justify-center gap-2 mt-4">
            <Button
              variant={language === "ar" ? "default" : "outline"}
              size="sm"
              onClick={() => setLanguage("ar")}
            >
              العربية
            </Button>
            <Button
              variant={language === "fr" ? "default" : "outline"}
              size="sm"
              onClick={() => setLanguage("fr")}
            >
              Français
            </Button>
          </div>
        </div>

        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
          <div className="h-[600px] flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div className="flex-1 max-w-[80%]">
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        message.role === "user"
                          ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white ml-auto"
                          : "bg-muted"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>

                    {message.recommendations && message.recommendations.length > 0 && (
                      <div className="mt-4 space-y-3">
                        <p className="text-sm font-semibold text-muted-foreground">
                          {language === "ar" ? "المؤسسات الموصى بها:" : "Institutions recommandées:"}
                        </p>
                        {message.recommendations.map((rec) => (
                          <Card key={rec.id} className="p-4 border-emerald-200 bg-white hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-3">
                              <Building2 className="w-5 h-5 text-emerald-600 mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <h3 className="font-bold text-foreground">
                                  {language === "ar" ? rec.nameAr : rec.nameFr}
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {language === "ar" ? rec.descriptionAr : rec.descriptionFr}
                                </p>
                                <div className="mt-3 space-y-1 text-sm">
                                  <div className="flex items-center gap-2 text-muted-foreground">
                                    <Phone className="w-4 h-4" />
                                    <span>{rec.phone}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="w-4 h-4" />
                                    <span>{rec.email}</span>
                                  </div>
                                  {rec.website && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                      <Globe className="w-4 h-4" />
                                      <a
                                        href={rec.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-emerald-600 hover:underline"
                                      >
                                        {rec.website}
                                      </a>
                                    </div>
                                  )}
                                </div>
                                <p className="text-sm text-emerald-700 mt-2 bg-emerald-50 p-2 rounded">
                                  <strong>{language === "ar" ? "السبب:" : "Raison:"}</strong> {rec.relevanceReason}
                                </p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                  {message.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t p-4 bg-white">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    language === "ar"
                      ? "اكتب سؤالك هنا..."
                      : "Écrivez votre question ici..."
                  }
                  disabled={loading}
                  className="flex-1"
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  size="icon"
                  className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
