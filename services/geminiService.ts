import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";
import { fileToBase64 } from "../utils/fileUtils";

const SYSTEM_INSTRUCTION = `
You are a highly specialized medical data extraction assistant designed to process medical exam reports (PDFs or Images). 
Your task is to extract exam results and consolidate them into comparative tables based on the patient's name.

Follow these rules strictly:
1. **Patient Grouping:** Create one consolidated table per patient. If multiple files belong to the same patient, merge their data.
2. **Header Info:** The most important identifier is the Patient's Full Name.
3. **Structure:**
   - Organize parameters in rows.
   - Organize Exam Dates in columns, sorted chronologically from oldest to newest.
4. **Data Extraction:**
   - Extract ONLY the Parameter Name and the numeric Result Value.
   - **DO NOT** include reference values/ranges.
   - **DO NOT** include units unless necessary for disambiguation, but prefer clean numbers.
   - If a value is missing for a specific date, use "-".
5. **Normalization:**
   - Normalize parameter names (e.g., "Hgb" and "Hemoglobina" should be treated as the same row).

**Output Format:**
You must return the data in a structured JSON format matching this schema:
{
  "patients": [
    {
      "patientName": "Full Name of Patient",
      "dates": ["DD/MM/YYYY", "DD/MM/YYYY"],
      "rows": [
        {
          "parameter": "Hemoglobina",
          "values": ["13.5", "14.2"] // Values corresponding to the dates array index
        }
      ]
    }
  ]
}
`;

export const analyzeMedicalExams = async (files: File[]): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set REACT_APP_GEMINI_API_KEY or allow the environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare file parts
  const fileParts = await Promise.all(
    files.map(async (file) => {
      const base64Data = await fileToBase64(file);
      return {
        inlineData: {
          mimeType: file.type,
          data: base64Data,
        },
      };
    })
  );

  // Switched to Flash model for faster processing
  const modelId = "gemini-3-flash-preview";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          ...fileParts,
          {
            text: "Analyze these medical exams and generate the comparative tables as requested. Return ONLY valid JSON.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        // Reduced thinking budget to prioritize speed over deep reasoning
        thinkingConfig: {
          thinkingBudget: 2048, 
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            patients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  patientName: { type: Type.STRING },
                  dates: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Dates of exams sorted oldest to newest (DD/MM/YYYY)",
                  },
                  rows: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        parameter: { type: Type.STRING },
                        values: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Result values corresponding to the dates columns",
                        },
                      },
                    },
                  },
                },
                required: ["patientName", "dates", "rows"],
              },
            },
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini.");
    }

    // Parse JSON
    const result = JSON.parse(text) as AnalysisResult;
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};