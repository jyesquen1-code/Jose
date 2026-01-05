
import React, { useState } from 'react';
import { Sparkles, BrainCircuit, RefreshCw, AlertCircle } from 'lucide-react';
import { getFinancialAdvice } from '../services/geminiService';
import { FinancialStats, Transaction, Client } from '../types';

interface AIChatProps {
  stats: FinancialStats;
  transactions: Transaction[];
  clients: Client[];
}

const AIChat: React.FC<AIChatProps> = ({ stats, transactions, clients }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalysis = async () => {
    setLoading(true);
    const result = await getFinancialAdvice(stats, transactions, clients);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              <BrainCircuit size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Asistente Financiero AI</h2>
              <p className="text-indigo-100">Analiza tus finanzas con la potencia de Gemini 3</p>
            </div>
          </div>
          <p className="mb-8 text-indigo-50 max-w-xl">
            Pulsa el botón de abajo para que nuestra IA analice tus patrones de ingresos, 
            gastos y comportamiento de clientes para darte consejos accionables.
          </p>
          <button 
            onClick={handleAnalysis}
            disabled={loading}
            className="group relative flex items-center space-x-2 bg-white text-indigo-600 px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-indigo-500/30 transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={20} />
            ) : (
              <Sparkles className="group-hover:animate-pulse" size={20} />
            )}
            <span>{loading ? 'Analizando Datos...' : 'Generar Análisis Inteligente'}</span>
          </button>
        </div>
        
        {/* Background decoration */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>
      </div>

      {!analysis && !loading && (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl py-20 text-center flex flex-col items-center justify-center">
          <div className="p-4 bg-slate-50 rounded-full mb-4">
            <AlertCircle size={40} className="text-slate-300" />
          </div>
          <p className="text-slate-500 font-medium">Haz clic en el botón superior para ver el análisis de tu negocio.</p>
        </div>
      )}

      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-full"></div>
          <div className="h-4 bg-slate-200 rounded w-5/6"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      )}

      {analysis && !loading && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 prose prose-slate max-w-none animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800 m-0">Resultado del Análisis</h3>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Generado hoy</span>
          </div>
          <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
            {analysis}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChat;
