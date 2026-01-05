
import { GoogleGenAI } from "@google/genai";
import { FinancialStats, Transaction, Client } from "../types";

export const getFinancialAdvice = async (stats: FinancialStats, transactions: Transaction[], clients: Client[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Actúa como un experto asesor financiero para pequeñas empresas en Perú. 
    Analiza los siguientes datos financieros reales de mi negocio (en SOLES S/) y proporciona:
    1. Un resumen ejecutivo del estado actual.
    2. Identifica 3 oportunidades de ahorro o mejora de ingresos.
    3. Una recomendación basada en la relación Ingresos/Egresos.

    Datos actuales (en Soles S/):
    - Ingresos Totales: S/ ${stats.totalIncome}
    - Egresos Totales: S/ ${stats.totalExpenses}
    - Balance Neto: S/ ${stats.balance}
    - Número de Clientes: ${clients.length}
    - Transacciones Recientes: ${transactions.slice(0, 10).map(t => `${t.description} (S/ ${t.amount})`).join(', ')}

    Responde en español, de forma profesional y motivadora, usando formato Markdown legible.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    return response.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Error al conectar con la inteligencia artificial. Por favor, intenta de nuevo.";
  }
};

export const generateSheetSummary = async (transactions: Transaction[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Tengo una lista de transacciones financieras en Soles (S/). Necesito que generes un "Resumen de Hoja de Cálculo".
    Proporciona únicamente 3 líneas de texto muy concisas que sirvan como notas para poner en la parte superior de un Google Sheet:
    1. El mayor gasto por categoría.
    2. El cliente que más ingresos ha generado este mes.
    3. Una breve proyección de flujo de caja para el próximo mes.
    
    Datos: ${JSON.stringify(transactions.slice(0, 50))}
    Responde de forma ejecutiva y técnica mencionando los montos en Soles.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Resumen no disponible.";
  } catch (error) {
    return "Error al generar resumen inteligente.";
  }
};
