import { GoogleGenAI } from "@google/genai";
import { AnalysisFormData, AnalysisResult } from "../types";

export const runCompetitiveAnalysis = async (data: AnalysisFormData): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  const servicesText = `
    - Servicios Principales (Core): ${data.services.primary.join(", ") || "No especificado"}
    - Servicios Secundarios: ${data.services.secondary.join(", ") || "No especificado"}
    - Servicios Terciarios: ${data.services.tertiary.join(", ") || "No especificado"}
  `;

  const prompt = `
    Actúa como un Estratega Digital Senior para 'Consultoría E3'. Realiza un Análisis Competitivo integral.
    
    Negocio Objetivo:
    - Nombre: ${data.businessName}
    - URL: ${data.websiteUrl}
    - Alcance: ${data.scope}
    - Palabras Clave: ${data.keywords.join(", ")}
    - Portafolio de Servicios del Cliente: 
      ${servicesText}
    - Competidores Sugeridos: ${data.knownCompetitors.length > 0 ? data.knownCompetitors.join(", ") : "NINGUNO PROPORCIONADO (Búsqueda Automática Requerida)"}

    TAREA:
    1. Usa Google Search para investigar al negocio objetivo.
    2. IDENTIFICACIÓN DE COMPETIDORES:
       - Si hay competidores sugeridos, analízalos.
       - Si NO hay competidores sugeridos o son pocos, USA GOOGLE SEARCH para encontrar los mejores competidores directos en el alcance "${data.scope}".
       - El objetivo es tener un total de entre 5 y 8 competidores relevantes + el negocio del cliente en la tabla (Total ~6-9 entidades). NO EXCEDAS de 9 para asegurar calidad y evitar errores de tiempo de espera.
    3. Analiza el Negocio Objetivo y cada competidor en 3 dimensiones (escala 0-100):
       A. Sitio Web (Velocidad, UX, Diseño, Claridad).
       B. Google My Business (Si aplica) / Presencia Local (Reseñas, Fotos).
       C. Redes Sociales (Actividad en FB/IG/LinkedIn, Engagement).
    4. DETECCIÓN DE PUBLICIDAD (ADS):
       - Identifica o estima si el competidor está invirtiendo activamente en Google Ads o Meta Ads.
    5. ANÁLISIS DE KEYWORDS (SEO/SEM):
       - Identifica las 8-10 palabras clave más valiosas (High Intent).
    6. ANÁLISIS DE DEMANDA:
       - Gap analysis de servicios y tendencias.

    IMPORTANTE:
    - El flag 'isClient' debe ser true SOLO para '${data.businessName}'.
    - Responde EXCLUSIVAMENTE con el JSON válido.

    ESTRUCTURA DEL JSON ESPERADA:
    {
      "competitors": [
        {
          "name": "Nombre Empresa",
          "url": "URL",
          "isClient": boolean,
          "totalScore": number,
          "ads": { "google": boolean, "meta": boolean },
          "website": { 
            "score": number, 
            "reason": "Resumen", 
            "subCriteria": [
              { "name": "Velocidad/Performance", "score": number, "observation": "Detalle" },
              { "name": "Diseño/UX", "score": number, "observation": "Detalle" },
              { "name": "Claridad de Oferta", "score": number, "observation": "Detalle" }
            ] 
          },
          "gmb": { 
            "score": number, 
            "reason": "Resumen", 
            "subCriteria": [
               { "name": "Calificación/Reseñas", "score": number, "observation": "Detalle" },
               { "name": "Información/Fotos", "score": number, "observation": "Detalle" }
            ]
          },
          "social": { 
            "score": number, 
            "reason": "Resumen", 
            "subCriteria": [
              { "name": "Frecuencia Posteo", "score": number, "observation": "Detalle" },
              { "name": "Engagement", "score": number, "observation": "Detalle" }
            ]
          }
        }
      ],
      "summary": {
        "strongestCompetitors": "Texto",
        "strengthsWeaknesses": "Texto",
        "opportunities": "Texto"
      },
      "topKeywords": ["Kwd1", "Kwd2"],
      "valueProps": {
        "gmb": ["Insight1"],
        "website": ["Insight1"],
        "social": ["Insight1"]
      },
      "marketDemand": {
         "clientServices": ["Lista"],
         "competitorTrends": ["Lista"],
         "marketGap": "Texto",
         "demandLevel": "Alta",
         "demandInsight": "Texto"
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    // Robust JSON extraction: Find the first '{' and the last '}'
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    
    if (jsonStart === -1 || jsonEnd === -1) {
       console.error("Invalid JSON format received:", text);
       throw new Error("La respuesta de la IA no tiene un formato JSON válido.");
    }

    const jsonString = text.substring(jsonStart, jsonEnd + 1);
    
    return JSON.parse(jsonString) as AnalysisResult;
  } catch (error) {
    console.error("Analysis Failed:", error);
    throw error;
  }
};