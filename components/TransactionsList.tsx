
import React, { useState, useMemo, memo } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { 
  Plus, 
  List, 
  Calendar as CalendarIcon, 
  LayoutGrid, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Search,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Download,
  Share2,
  Trash2,
  X,
  AlertTriangle,
  Table as TableIcon,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  Edit2
} from 'lucide-react';
import { Transaction, TransactionType, Client } from '../types';
import { generateSheetSummary } from '../services/geminiService';

const TransactionRow = memo(({ t, onDeleteRequest, onEditRequest }: { t: Transaction, onDeleteRequest: (t: Transaction) => void, onEditRequest: (t: Transaction) => void }) => (
  <tr className="hover:bg-slate-50 transition-colors group">
    <td className="px-6 py-4">
      <div className="flex items-center space-x-3">
        <div className={t.type === TransactionType.INCOME ? 'text-green-500' : 'text-red-500'}>
          {t.type === TransactionType.INCOME ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{t.description}</p>
          {t.clientName && (
            <p className="text-[10px] text-indigo-400 font-bold uppercase flex items-center gap-1">
              <Share2 size={10} /> {t.clientName}
            </p>
          )}
        </div>
      </div>
    </td>
    <td className="px-6 py-4">
      <span className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase rounded-md">
        {t.category || "General"}
      </span>
    </td>
    <td className="px-6 py-4 text-sm text-slate-600">{t.date}</td>
    <td className={`px-6 py-4 text-right font-bold ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>
      {t.type === TransactionType.INCOME ? '+' : '-'}S/ {t.amount.toLocaleString()}
    </td>
    <td className="px-6 py-4 text-right">
      <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-all">
        <button 
          onClick={() => onEditRequest(t)}
          className="p-1.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title="Editar Pago"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => onDeleteRequest(t)}
          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Eliminar Registro"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </td>
  </tr>
));

interface TransactionsListProps {
  transactions: Transaction[];
  clients: Client[];
  onAddTransaction: (transaction: Transaction) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const TransactionsList: React.FC<TransactionsListProps> = ({ transactions, clients, onAddTransaction, onUpdateTransaction, onDeleteTransaction }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [sheetSummary, setSheetSummary] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    amount: 0,
    type: TransactionType.INCOME,
    clientId: '',
    category: 'Varios',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === formData.clientId);
    const transaction: Transaction = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      clientName: client?.name
    };
    onAddTransaction(transaction);
    setIsModalOpen(false);
    setFormData({ amount: 0, type: TransactionType.INCOME, clientId: '', category: 'Varios', description: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (transactionToEdit) {
      onUpdateTransaction(transactionToEdit);
      setIsEditModalOpen(false);
      setTransactionToEdit(null);
    }
  };

  const confirmDelete = () => {
    if (transactionToDelete) {
      onDeleteTransaction(transactionToDelete.id);
      setTransactionToDelete(null);
    }
  };

  const openEditModal = (t: Transaction) => {
    setTransactionToEdit(t);
    setIsEditModalOpen(true);
  };

  const exportToCSV = () => {
    const headers = ["ID", "Fecha", "Tipo", "Cliente", "Monto", "Categoria", "Descripcion"];
    const rows = transactions.map(t => [t.id, t.date, t.type === TransactionType.INCOME ? "Ingreso" : "Egreso", t.clientName || "N/A", t.amount.toString(), t.category || "General", `"${t.description.replace(/"/g, '""')}"`]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `yesquen_net_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const copyForSheets = () => {
    const headers = ["Fecha", "Tipo", "Cliente", "Monto", "Categoría", "Descripción"];
    const rows = transactions.map(t => [t.date, t.type === TransactionType.INCOME ? "Ingreso" : "Egreso", t.clientName || "N/A", t.amount, t.category || "General", t.description]);
    const tsvContent = [headers.join("\t"), ...rows.map(row => row.join("\t"))].join("\n");
    navigator.clipboard.writeText(tsvContent).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    const summary = await generateSheetSummary(transactions);
    setSheetSummary(summary);
    setIsSummarizing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex p-1 bg-slate-200/50 rounded-xl w-fit">
          <NavLink to="list" className={({isActive}) => `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${isActive ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            <List size={18} />
            <span>Lista</span>
          </NavLink>
          <NavLink to="calendar" className={({isActive}) => `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${isActive ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            <CalendarIcon size={18} />
            <span>Calendario</span>
          </NavLink>
          <NavLink to="summary" className={({isActive}) => `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${isActive ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            <LayoutGrid size={18} />
            <span>Resumen</span>
          </NavLink>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button 
            onClick={handleGenerateSummary}
            disabled={isSummarizing}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-violet-600 text-white px-3 py-2 rounded-xl hover:shadow-lg transition-all shadow-sm font-bold text-xs disabled:opacity-50"
          >
            {isSummarizing ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
            <span>{isSummarizing ? 'Analizando...' : 'Resumen AI'}</span>
          </button>

          <button 
            onClick={copyForSheets}
            className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-xl transition-all shadow-sm font-bold text-sm border ${copySuccess ? 'bg-green-50 border-green-200 text-green-600' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            {copySuccess ? <Check size={18} /> : <TableIcon size={18} className="text-emerald-500" />}
            <span className="hidden sm:inline">{copySuccess ? '¡Listo para Pegar!' : 'Sinc. Google Sheets'}</span>
          </button>

          <button onClick={exportToCSV} className="flex items-center justify-center space-x-2 bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm font-bold text-sm">
            <Download size={18} className="text-indigo-500" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition-colors shadow-md font-bold text-sm">
            <Plus size={20} />
            <span>Nueva Transacción</span>
          </button>
        </div>
      </div>

      {sheetSummary && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-start gap-4 animate-in slide-in-from-top-2 duration-300">
          <div className="p-2 bg-white rounded-xl shadow-sm">
            <Sparkles size={20} className="text-indigo-600" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Análisis para Hoja de Cálculo</p>
            <p className="text-sm text-indigo-900 leading-relaxed italic">{sheetSummary}</p>
          </div>
          <button onClick={() => setSheetSummary(null)} className="text-indigo-300 hover:text-indigo-500"><X size={18} /></button>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[500px]">
        <Routes>
          <Route path="list" element={<TransactionListView transactions={transactions} onDeleteRequest={setTransactionToDelete} onEditRequest={openEditModal} />} />
          <Route path="calendar" element={<TransactionCalendarView transactions={transactions} />} />
          <Route path="summary" element={<TransactionSummaryView transactions={transactions} />} />
          <Route path="/" element={<Navigate to="list" replace />} />
        </Routes>
      </div>

      {/* Modal Editar Transacción */}
      {isEditModalOpen && transactionToEdit && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">Editar Transacción</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2"><X size={24} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button type="button" onClick={() => setTransactionToEdit({...transactionToEdit, type: TransactionType.INCOME})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${transactionToEdit.type === TransactionType.INCOME ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500'}`}>Ingreso</button>
                <button type="button" onClick={() => setTransactionToEdit({...transactionToEdit, type: TransactionType.EXPENSE})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${transactionToEdit.type === TransactionType.EXPENSE ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'}`}>Egreso</button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Monto (S/)</label>
                    <input required type="number" className="w-full px-4 py-3 border rounded-xl font-bold bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={transactionToEdit.amount} onChange={e => setTransactionToEdit({...transactionToEdit, amount: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Fecha</label>
                    <input required type="date" className="w-full px-4 py-3 border rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={transactionToEdit.date} onChange={e => setTransactionToEdit({...transactionToEdit, date: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Descripción</label>
                  <input required type="text" className="w-full px-4 py-3 border rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={transactionToEdit.description} onChange={e => setTransactionToEdit({...transactionToEdit, description: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Categoría</label>
                  <input type="text" className="w-full px-4 py-3 border rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={transactionToEdit.category} onChange={e => setTransactionToEdit({...transactionToEdit, category: e.target.value})} />
                </div>
              </div>
              <button type="submit" className={`w-full py-4 rounded-xl font-black uppercase text-sm tracking-widest text-white shadow-xl ${transactionToEdit.type === TransactionType.INCOME ? 'bg-green-600 shadow-green-100' : 'bg-red-600 shadow-red-100'}`}>
                Actualizar Registro
              </button>
            </form>
          </div>
        </div>
      )}

      {transactionToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 text-red-600 rounded-full mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-center text-slate-800 mb-2">¿Eliminar transacción?</h3>
            <p className="text-sm text-slate-500 text-center mb-6">
              Estás a punto de eliminar el registro de <span className="font-bold text-slate-700">{transactionToDelete.description}</span> por un monto de <span className="font-bold text-slate-700">S/ {transactionToDelete.amount}</span>.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setTransactionToDelete(null)} className="flex-1 py-2 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 py-2 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-100">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">Registrar Transacción</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button type="button" onClick={() => setFormData({...formData, type: TransactionType.INCOME})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formData.type === TransactionType.INCOME ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500'}`}>Ingreso</button>
                <button type="button" onClick={() => setFormData({...formData, type: TransactionType.EXPENSE})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formData.type === TransactionType.EXPENSE ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'}`}>Egreso</button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Monto (S/)</label>
                    <input required type="number" className="w-full px-4 py-2 border rounded-lg font-bold" value={formData.amount || ''} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Fecha</label>
                    <input required type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Descripción</label>
                  <input required type="text" placeholder="Ej: Pago internet Octubre" className="w-full px-4 py-2 border rounded-lg" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Categoría</label>
                  <input type="text" className="w-full px-4 py-2 border rounded-lg" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
              </div>
              <button type="submit" className={`w-full py-4 rounded-xl font-bold text-white shadow-lg ${formData.type === TransactionType.INCOME ? 'bg-green-600' : 'bg-red-600'}`}>Confirmar Registro</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const TransactionListView: React.FC<{ transactions: Transaction[], onDeleteRequest: (t: Transaction) => void, onEditRequest: (t: Transaction) => void }> = ({ transactions, onDeleteRequest, onEditRequest }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const filtered = useMemo(() => {
    if (!searchTerm) return transactions;
    const low = searchTerm.toLowerCase();
    return transactions.filter(t => t.description.toLowerCase().includes(low) || t.category?.toLowerCase().includes(low) || t.clientName?.toLowerCase().includes(low));
  }, [transactions, searchTerm]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input type="text" placeholder="Buscar..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="px-6 py-4">Transacción</th>
              <th className="px-6 py-4">Categoría</th>
              <th className="px-6 py-4">Fecha</th>
              <th className="px-6 py-4 text-right">Monto</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(t => <TransactionRow key={t.id} t={t} onDeleteRequest={onDeleteRequest} onEditRequest={onEditRequest} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ... Resto de sub-vistas del TransactionList se mantienen igual ...
const TransactionCalendarView: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const daysInMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(), [currentDate]);
  const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(), [currentDate]);
  const days = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth]);
  const padding = useMemo(() => Array.from({ length: firstDayOfMonth }, (_, i) => null), [firstDayOfMonth]);
  const getDayTransactions = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return transactions.filter(t => t.date === dateStr);
  };
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-lg font-bold text-slate-800 capitalize">{currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}</h3>
        <div className="flex space-x-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-2 hover:bg-slate-100 rounded-lg"><ChevronLeft size={20}/></button>
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-2 hover:bg-slate-100 rounded-lg"><ChevronRight size={20}/></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => (
          <div key={d} className="bg-slate-50 p-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">{d}</div>
        ))}
        {[...padding, ...days].map((day, idx) => (
          <div key={idx} className="bg-white h-28 sm:h-32 p-1.5 flex flex-col group hover:bg-indigo-50/30 transition-all">
            {day !== null && (
              <>
                <span className="text-xs font-bold text-slate-400">{day}</span>
                <div className="mt-1 space-y-1 overflow-y-auto hide-scrollbar flex-1">
                  {getDayTransactions(day).map(t => (
                    <div key={t.id} className={`text-[8px] p-1 rounded font-bold truncate ${t.type === TransactionType.INCOME ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      S/ {t.amount}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const TransactionSummaryView: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthTransactions = useMemo(() => transactions.filter(t => t.date.startsWith(currentMonth)), [transactions, currentMonth]);
  const stats = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const t of monthTransactions) {
      if (t.type === TransactionType.INCOME) inc += t.amount;
      else exp += t.amount;
    }
    return { inc, exp };
  }, [monthTransactions]);
  const topCategories = useMemo(() => {
    const cats: Record<string, number> = {};
    for (const t of monthTransactions) {
      const c = t.category || "General";
      cats[c] = (cats[c] || 0) + t.amount;
    }
    return Object.entries(cats).sort(([, a], [, b]) => b - a).slice(0, 5);
  }, [monthTransactions]);

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100 shadow-sm">
          <p className="text-xs font-bold text-green-600 uppercase mb-2">Ingresos Mes</p>
          <p className="text-3xl font-bold text-green-700">S/ {stats.inc.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 p-6 rounded-2xl border border-red-100 shadow-sm">
          <p className="text-xs font-bold text-red-600 uppercase mb-2">Gastos Mes</p>
          <p className="text-3xl font-bold text-red-700">S/ {stats.exp.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl border border-indigo-100 shadow-sm">
          <p className="text-xs font-bold text-indigo-600 uppercase mb-2">Operaciones</p>
          <p className="text-3xl font-bold text-indigo-700">{monthTransactions.length}</p>
        </div>
      </div>
      <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-8 text-center">Top Categorías</h4>
        <div className="space-y-6 max-w-lg mx-auto">
          {topCategories.map(([cat, val]) => (
            <div key={cat} className="space-y-2">
              <div className="flex justify-between text-[11px] font-bold text-slate-600 uppercase">
                <span>{cat}</span>
                <span className="text-slate-400">S/ {val.toLocaleString()}</span>
              </div>
              <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-slate-200">
                <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${Math.min((val/(stats.inc+stats.exp))*100, 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TransactionsList;
