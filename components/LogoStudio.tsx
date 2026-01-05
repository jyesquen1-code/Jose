
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Palette, Sparkles, Download, RefreshCw, Check, Image as ImageIcon } from 'lucide-react';

const LogoStudio: React.FC = () => {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateLogo = async () => {
    setLoading(true);
    setError(null);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Specific prompt for a professional financial logo
    const prompt = `A professional, minimalist and modern logo for a financial management app named "FinanzaPro". 
    The logo should feature a stylized upward-pointing trend arrow combined with a wallet or a shield silhouette. 
    Color palette: Deep Indigo (#4f46e5), Emerald Green (#10b981), and Slate Gray (#334155). 
    Background should be solid white. The style should be vector-like, flat design, clean lines, and reflect growth, trust, and professionalism. No text or very minimal high-quality typography.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        },
      });

      let foundImage = false;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          setLogoUrl(`data:image/png;base64,${base64Data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        setError("La IA no devolvió ninguna imagen. Intenta de nuevo.");
      }
    } catch (err) {
      console.error("Logo Generation Error:", err);
      setError("Error al generar el logo. Verifica tu conexión o API Key.");
    } finally {
      setLoading(false);
    }
  };

  const downloadLogo = () => {
    if (!logoUrl) return;
    const link = document.createElement("a");
    link.href = logoUrl;
    link.download = "FinanzaPro_Logo.png";
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-indigo-600">
              <Palette size={24} />
              <h2 className="text-2xl font-bold text-slate-800">Logo Studio</h2>
            </div>
            <p className="text-slate-500 max-w-md">
              Crea la identidad visual de tu marca usando Inteligencia Artificial Generativa. 
              Refleja profesionalismo y crecimiento financiero con un solo clic.
            </p>
          </div>
          <button 
            onClick={generateLogo}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={20} /> : <Sparkles size={20} />}
            <span>{loading ? 'Diseñando...' : 'Generar Logo Pro'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Preview Section */}
        <div className="bg-slate-100 rounded-3xl aspect-square flex items-center justify-center border-4 border-white shadow-inner relative overflow-hidden">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt="Generated Logo" 
              className="w-full h-full object-contain animate-in zoom-in duration-500"
            />
          ) : (
            <div className="text-center space-y-4 px-8">
              <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto text-slate-300">
                <ImageIcon size={40} />
              </div>
              <p className="text-slate-400 font-medium text-sm">El logo generado aparecerá aquí</p>
            </div>
          )}
          
          {logoUrl && !loading && (
            <div className="absolute bottom-4 right-4">
              <button 
                onClick={downloadLogo}
                className="p-3 bg-white text-indigo-600 rounded-xl shadow-lg hover:bg-indigo-50 transition-colors"
                title="Descargar Logo"
              >
                <Download size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Branding Guide Section */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Paleta Oficial</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-3 p-2 border border-slate-100 rounded-xl">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg shadow-sm"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Indigo Primary</p>
                  <p className="text-[10px] text-slate-400">#4F46E5</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 border border-slate-100 rounded-xl">
                <div className="w-10 h-10 bg-emerald-500 rounded-lg shadow-sm"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Emerald Growth</p>
                  <p className="text-[10px] text-slate-400">#10B981</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 border border-slate-100 rounded-xl">
                <div className="w-10 h-10 bg-slate-700 rounded-lg shadow-sm"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Slate Trust</p>
                  <p className="text-[10px] text-slate-400">#334155</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 border border-slate-100 rounded-xl">
                <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg shadow-sm"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">White Clean</p>
                  <p className="text-[10px] text-slate-400">#FFFFFF</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Valores de Marca</h3>
            <div className="space-y-3">
              {[
                "Crecimiento Exponencial",
                "Seguridad y Confianza",
                "Simplicidad Moderna",
                "Claridad Financiera"
              ].map((val, i) => (
                <div key={i} className="flex items-center space-x-3 text-sm text-slate-600 font-medium">
                  <div className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span>{val}</span>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center space-x-3 text-red-600 text-sm">
              <RefreshCw size={18} />
              <p>{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogoStudio;
