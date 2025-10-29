import { api } from "encore.dev/api";
import db from "../db";

interface AskRequest {
  message: string;
  language?: "ar" | "fr";
}

export interface RecommendedInstitution {
  id: number;
  nameAr: string;
  nameFr: string;
  descriptionAr: string;
  descriptionFr: string;
  category: string;
  phone: string;
  email: string;
  website?: string;
  relevanceReason: string;
}

export interface AskResponse {
  reply: string;
  recommendations: RecommendedInstitution[];
}

export const ask = api<AskRequest, AskResponse>(
  { expose: true, method: "POST", path: "/chat/ask" },
  async ({ message, language = "ar" }) => {
    const institutions = await db.rawQueryAll<any>(
      `SELECT id, name_ar, name_fr, description_ar, description_fr, category, phone, email, website 
       FROM institutions 
       ORDER BY category, name_ar`
    );

    const institutionsList = institutions.map((inst) => ({
      id: inst.id,
      nameAr: inst.name_ar,
      nameFr: inst.name_fr,
      descriptionAr: inst.description_ar,
      descriptionFr: inst.description_fr,
      category: inst.category,
      phone: inst.phone,
      email: inst.email,
      website: inst.website,
    }));

    const systemPrompt = language === "ar" 
      ? `أنت مساعد ذكي للمواطنين الجزائريين. مهمتك هي مساعدتهم في العثور على المؤسسة الحكومية المناسبة لحل مشاكلهم.

لديك قائمة بجميع المؤسسات الحكومية الجزائرية (الوزارات، الولايات، المؤسسات العمومية، مراكز البحث).

عندما يسألك المستخدم عن مشكلة:
1. افهم المشكلة جيداً
2. حدد المؤسسة أو المؤسسات المناسبة للتعامل مع هذه المشكلة
3. قدم إجابة مفيدة ومختصرة بالعربية
4. قدم قائمة بالمؤسسات الموصى بها (من 1 إلى 3 مؤسسات)

يجب أن تكون إجابتك بصيغة JSON فقط:
{
  "reply": "نص الإجابة بالعربية",
  "recommendedInstitutions": [
    {
      "id": رقم المؤسسة,
      "reason": "سبب التوصية بهذه المؤسسة"
    }
  ]
}

قائمة المؤسسات المتاحة:
${JSON.stringify(institutionsList, null, 2)}`
      : `You are an intelligent assistant for Algerian citizens. Your task is to help them find the appropriate government institution to solve their problems.

You have a list of all Algerian government institutions (ministries, wilayas, public institutions, research centers).

When a user asks about a problem:
1. Understand the problem well
2. Identify the appropriate institution(s) to handle this problem
3. Provide a helpful and concise answer in French
4. Provide a list of recommended institutions (1 to 3 institutions)

Your answer must be in JSON format only:
{
  "reply": "Answer text in French",
  "recommendedInstitutions": [
    {
      "id": institution number,
      "reason": "Reason for recommending this institution"
    }
  ]
}

Available institutions:
${JSON.stringify(institutionsList, null, 2)}`;

    const prompt = language === "ar"
      ? `سؤال المستخدم: ${message}\n\nقدم الإجابة بصيغة JSON فقط.`
      : `User question: ${message}\n\nProvide the answer in JSON format only.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY || ""}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
      }),
    });

    const aiResponse = await response.json() as any;

    let parsedResponse: { reply: string; recommendedInstitutions: Array<{ id: number; reason: string }> };
    
    try {
      const content = aiResponse.choices[0].message.content.trim();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } else {
        parsedResponse = JSON.parse(content);
      }
    } catch (error) {
      parsedResponse = {
        reply: language === "ar" 
          ? "عذراً، لم أتمكن من فهم سؤالك. يرجى المحاولة مرة أخرى."
          : "Désolé, je n'ai pas pu comprendre votre question. Veuillez réessayer.",
        recommendedInstitutions: [],
      };
    }

    const recommendations = parsedResponse.recommendedInstitutions
      .map((rec) => {
        const inst = institutionsList.find((i) => i.id === rec.id);
        if (!inst) {
          return null;
        }
        return {
          id: inst.id,
          nameAr: inst.nameAr,
          nameFr: inst.nameFr,
          descriptionAr: inst.descriptionAr,
          descriptionFr: inst.descriptionFr,
          category: inst.category,
          phone: inst.phone,
          email: inst.email,
          website: inst.website,
          relevanceReason: rec.reason,
        };
      })
      .filter((rec) => rec !== null) as RecommendedInstitution[];

    return {
      reply: parsedResponse.reply,
      recommendations,
    };
  }
);
