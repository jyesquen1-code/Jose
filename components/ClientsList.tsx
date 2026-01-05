
import React, { useState, useMemo, memo } from 'react';
import { 
  Plus, Search, CheckCircle, AlertTriangle, UserPlus, History, CreditCard, Trash2, X, 
  MessageCircle, Phone, UserCheck, UserX, Edit2, Power, Info, Check, Square, ListChecks, Lock,
  Send, Users, CheckSquare, MinusSquare, MapPin, Filter
} from 'lucide-react';
import { Client, ClientStatus, Transaction, TransactionType } from '../types';

// Ayudante para obtener nombres de meses
const getMonthName = (monthStr: string) => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleString('es-ES', { month: 'long' }).toUpperCase();
};

const ClientCard = memo(({ 
  client, clientHistory, isExpanded, isSelected, onExpand, onCobrarClick, onDeleteRequest, onEditRequest, onWhatsAppRequest, onToggleStatus, onSelect 
}: { 
  client: Client, clientHistory: Transaction[], isExpanded: boolean, isSelected: boolean, onExpand: (id: string | null) => void,
  onCobrarClick: (c: Client, debt: any) => void, onDeleteRequest: (c: Client) => void, onEditRequest: (c: Client) => void,
  onWhatsAppRequest: (c: Client, debt: any) => void, onToggleStatus: (c: Client) => void, onSelect: (id: string) => void
}) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const isActive = client.status === ClientStatus.ACTIVE;

  const debtDetails = useMemo(() => {
    const monthsSinceReg = [];
    let curr = new Date(client.registrationDate.slice(0, 7) + '-01');
    const last = new Date(currentMonth + '-01');
    while (curr <= last) {
      monthsSinceReg.push(curr.toISOString().slice(0, 7));
      curr.setMonth(curr.getMonth() + 1);
    }

    const unpaidMonths = monthsSinceReg.map(m => {
      const paid = clientHistory
        .filter(t => t.forMonth === m && t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);
      return { month: m, owed: client.monthlyFee - paid, paid };
    }).filter(m => m.owed > 0);

    const totalOwed = unpaidMonths.reduce((sum, m) => sum + m.owed, 0);
    return { unpaidMonths, totalOwed };
  }, [client, clientHistory, currentMonth]);

  const totalPaid = clientHistory.reduce((sum, t) => sum + t.amount, 0);

  const lastPayment = useMemo(() => {
    const incomeTransactions = clientHistory.filter(t => t.type === TransactionType.INCOME);
    if (incomeTransactions.length === 0) return null;
    return [...incomeTransactions].sort((a, b) => b.date.localeCompare(a.date))[0];
  }, [clientHistory]);

  return (
    <div className={`bg-white rounded-[2rem] shadow-sm border-2 transition-all duration-500 flex flex-col h-fit overflow-hidden relative group ${isSelected ? 'border-indigo-500 ring-4 ring-indigo-500/10 scale-[1.02]' : 'border-slate-200'}`}>
      
      <button 
        onClick={() => onSelect(client.id)}
        className={`absolute top-4 left-4 z-30 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 text-transparent hover:border-indigo-400'}`}
      >
        <Check size={14} strokeWidth={4} />
      </button>

      <div className="absolute top-4 right-4 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all z-20">
        <button onClick={() => onToggleStatus(client)} className={`p-2 rounded-xl transition-all ${isActive ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}><Power size={16} /></button>
        <button onClick={() => onEditRequest(client)} className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit2 size={16} /></button>
        <button onClick={() => onDeleteRequest(client)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} /></button>
      </div>

      <div className="p-6 pb-4 relative z-10 pt-12">
        <div className="flex items-center justify-between mb-6 pr-12">
          <div className="flex flex-col gap-1.5">
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isActive ? (debtDetails.totalOwed > 0 ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50') : 'text-slate-400 bg-slate-100'}`}>
              {debtDetails.totalOwed > 0 ? <AlertTriangle size={12} /> : <CheckCircle size={12} />}
              <span>{isActive ? (debtDetails.totalOwed > 0 ? 'Con Deuda' : 'Al Día') : 'Suspendido'}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 text-slate-500 rounded-lg text-[9px] font-black uppercase tracking-wider w-fit">
              <MapPin size={10} />
              <span>{client.location || 'Sin Localidad'}</span>
            </div>
          </div>
          <div className="text-slate-400 bg-slate-50 px-2 py-1 rounded-lg text-[10px] font-bold">Corte: Día {client.reminderDay}</div>
        </div>
        
        <div className="flex items-center space-x-4 mb-6">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-lg ${isActive ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-slate-200 text-slate-400 shadow-none'}`}>{client.name.charAt(0)}</div>
          <div className="overflow-hidden">
            <h4 className="font-bold text-slate-800 truncate text-lg tracking-tight">{client.name}</h4>
            <p className="text-[10px] font-bold text-indigo-500 flex items-center gap-1"><Phone size={10} /> {client.phone}</p>
          </div>
        </div>

        {isActive && debtDetails.totalOwed > 0 && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Monto Pendiente</span>
              <span className="text-sm font-black text-rose-700">S/ {debtDetails.totalOwed.toLocaleString()}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {debtDetails.unpaidMonths.map(m => (
                <div key={m.month} className="bg-white border border-rose-200 px-2 py-1 rounded-lg flex flex-col items-center min-w-[50px] shadow-sm">
                  <span className="text-[8px] font-black uppercase text-rose-400">{getMonthName(m.month).slice(0, 3)}</span>
                  <span className="text-[10px] font-bold text-rose-800">S/ {m.owed}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
            <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1">Último Pago</p>
            {lastPayment ? <p className="text-[11px] font-bold text-slate-700">{lastPayment.date}</p> : <p className="text-[10px] text-slate-400 italic">N/A</p>}
          </div>
          <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-100">
            <p className="text-[9px] text-emerald-600 uppercase font-black tracking-widest mb-1">Total Pagado</p>
            <p className="text-[11px] font-black text-emerald-700">S/ {totalPaid.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 mt-auto relative z-10">
        {!isActive && (
          <div className="mb-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-[10px] font-black uppercase text-center flex items-center justify-center gap-2">
            <Lock size={12} /> Cuenta Bloqueada
          </div>
        )}
        
        <div className="flex flex-col space-y-2">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onExpand(isExpanded ? null : client.id)} 
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl text-xs font-bold transition-all border ${isExpanded ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              <History size={14} /> 
              <span>{isExpanded ? 'Ocultar' : 'Historial'}</span>
            </button>
            <button 
              disabled={!isActive} 
              onClick={() => onCobrarClick(client, debtDetails)} 
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl text-xs font-bold transition-all shadow-lg active:scale-95 ${isActive ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100' : 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed border border-slate-200'}`}
            >
              <CreditCard size={14} /> 
              <span>Cobrar</span>
            </button>
          </div>
          <button 
            disabled={!isActive} 
            onClick={() => onWhatsAppRequest(client, debtDetails)} 
            className={`w-full flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 border-2 ${isActive ? 'bg-white text-emerald-600 border-emerald-500 hover:bg-emerald-50' : 'bg-slate-50 text-slate-300 border-slate-200'}`}
          >
            <MessageCircle size={14} fill="currentColor" /> 
            <span>WhatsApp Recordatorio</span>
          </button>
        </div>

        {isExpanded && (
          <div className="border-t border-slate-100 pt-5 mt-4 animate-in slide-in-from-top-4 duration-500">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Transacciones Recientes</h5>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 hide-scrollbar">
              {clientHistory.length > 0 ? clientHistory.map(pay => (
                <div key={pay.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <p className="text-[10px] font-black text-indigo-600 uppercase mb-0.5">{getMonthName(pay.forMonth || pay.date.slice(0, 7))}</p>
                    <p className="text-[9px] text-slate-400">{pay.date}</p>
                  </div>
                  <p className="text-xs font-black text-slate-800">S/ {pay.amount}</p>
                </div>
              )) : (
                <p className="text-[10px] text-slate-400 text-center py-4 italic">Sin historial de pagos</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

interface ClientsListProps {
  clients: Client[]; transactions: Transaction[]; onAddClient: (c: Client) => void; 
  onAddTransaction: (t: Transaction) => void; onUpdateClient: (c: Client) => void; onDeleteClient: (id: string) => void;
}

const ClientsList: React.FC<ClientsListProps> = ({ clients, transactions, onAddClient, onAddTransaction, onUpdateClient, onDeleteClient }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCobrarModalOpen, setIsCobrarModalOpen] = useState(false);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [selectedClientIds, setSelectedClientIds] = useState<Set<string>>(new Set());
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('all');
  const [broadcastMessage, setBroadcastMessage] = useState(
    `🔵 *INTERNET FIJO RURAL YESQUEN_NET* 🔵\n` +
    `🗓️ Recuerde que su último dia de pago es el dia *__DIA__* de cada mes. 💰 Puede realizar depósito o transferencia a nuestras cuentas:\n` +
    `🏦 *INTERBANK* 8983229060513 Jose Yesquen\n` +
    `🏦 *MI BANCO* 6020138252 José Yesquen\n` +
    `🏦 *BCP* 41506129795009 José Yesquen 📲 *YAPE/PLIN:* 973039731 José Yesquen\n` +
    `📸 No olvide enviar foto de su voucher.`
  );
  
  const [clientToCobrar, setClientToCobrar] = useState<{client: Client, debt: any} | null>(null);
  const [cobroData, setCobroData] = useState({ amount: 0, selectedMonths: [] as string[], date: new Date().toISOString().split('T')[0] });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);
  const [newClient, setNewClient] = useState({ name: '', phone: '', monthlyFee: 0, reminderDay: 15, location: '' });

  // Obtener lista única de localidades
  const locations = useMemo(() => {
    const locs = Array.from(new Set(clients.map(c => c.location).filter(Boolean)));
    return locs.sort();
  }, [clients]);

  const filteredClients = useMemo(() => {
    let result = clients;
    
    // Filtro por localidad
    if (selectedLocationFilter !== 'all') {
      result = result.filter(c => c.location === selectedLocationFilter);
    }
    
    // Filtro por búsqueda
    if (searchTerm) {
      const low = searchTerm.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(low) || (c.location && c.location.toLowerCase().includes(low)));
    }
    
    return result;
  }, [clients, searchTerm, selectedLocationFilter]);

  const toggleSelectAll = () => {
    if (selectedClientIds.size === filteredClients.length) {
      setSelectedClientIds(new Set());
    } else {
      setSelectedClientIds(new Set(filteredClients.map(c => c.id)));
    }
  };

  const toggleClientSelection = (id: string) => {
    const next = new Set(selectedClientIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedClientIds(next);
  };

  const handleSendBroadcast = () => {
    const selectedClients = clients.filter(c => selectedClientIds.has(c.id));
    selectedClients.forEach((client, index) => {
      setTimeout(() => {
        const finalMessage = broadcastMessage.replace('__DIA__', client.reminderDay.toString());
        const url = `https://wa.me/${client.phone.replace(/\D/g, '')}?text=${encodeURIComponent(finalMessage)}`;
        window.open(url, '_blank');
      }, index * 800); 
    });
    setIsBroadcastModalOpen(false);
    setSelectedClientIds(new Set());
  };

  const toggleMonthSelection = (month: string) => {
    if (!clientToCobrar) return;
    setCobroData(prev => {
      const isSelected = prev.selectedMonths.includes(month);
      const newSelected = isSelected 
        ? prev.selectedMonths.filter(m => m !== month)
        : [...prev.selectedMonths, month];
      let newAmount = 0;
      newSelected.forEach(mStr => {
        const mData = clientToCobrar.debt.unpaidMonths.find((um: any) => um.month === mStr);
        if (mData) newAmount += mData.owed;
      });
      return { ...prev, selectedMonths: newSelected, amount: newAmount };
    });
  };

  const selectAllMonths = () => {
    if (!clientToCobrar) return;
    const allMonths = clientToCobrar.debt.unpaidMonths.map((m: any) => m.month);
    setCobroData(prev => ({ ...prev, selectedMonths: allMonths, amount: clientToCobrar.debt.totalOwed }));
  };

  const handleCobroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clientToCobrar && cobroData.selectedMonths.length > 0) {
      cobroData.selectedMonths.forEach(mStr => {
        const mData = clientToCobrar.debt.unpaidMonths.find((um: any) => um.month === mStr);
        if (mData) {
          onAddTransaction({
            id: Math.random().toString(36).substr(2, 9),
            clientId: clientToCobrar.client.id,
            clientName: clientToCobrar.client.name,
            amount: cobroData.selectedMonths.length === 1 ? cobroData.amount : mData.owed,
            type: TransactionType.INCOME,
            date: cobroData.date,
            forMonth: mStr,
            category: 'Cuota Mensual',
            description: `Pago ${getMonthName(mStr)} - ${clientToCobrar.client.name}`
          });
        }
      });
      setIsCobrarModalOpen(false);
      setClientToCobrar(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddClient({ 
      ...newClient, 
      id: Math.random().toString(36).substr(2, 9), 
      status: ClientStatus.ACTIVE, 
      registrationDate: new Date().toISOString().split('T')[0],
      email: `${newClient.name.toLowerCase().replace(/\s/g, '')}@yesquen.net`
    });
    setIsModalOpen(false);
    setNewClient({ name: '', phone: '', monthlyFee: 0, reminderDay: 15, location: '' });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clientToEdit) {
      onUpdateClient(clientToEdit);
      setIsEditModalOpen(false);
      setClientToEdit(null);
    }
  };

  const handleWhatsAppReminder = (client: Client, debt: any) => {
    const message = `🔵 *INTERNET FIJO RURAL YESQUEN_NET* 🔵\n` +
      `🗓️ Recuerde que su último dia de pago es el dia *${client.reminderDay}* de cada mes. 💰 Puede realizar depósito o transferencia a nuestras cuentas:\n` +
      `🏦 *INTERBANK* 8983229060513 Jose Yesquen\n` +
      `🏦 *MI BANCO* 6020138252 José Yesquen\n` +
      `🏦 *BCP* 41506129795009 José Yesquen 📲 *YAPE/PLIN:* 973039731 José Yesquen\n` +
      `📸 No olvide enviar foto de su voucher.\n` +
      `📍 *Recuerde:* También podrá realizar su pago en Novedades Santamaria (Dirección de la antena principal de Salinas Sur), deberá pagar un S/. 1 adicional por comisión.\n\n` +
      `*Escríbenos:* WhatsApp: 930457805`;
    const url = `https://wa.me/${client.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-8 pb-20">
      {/* SECCIÓN DE FILTROS Y BÚSQUEDA */}
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input type="text" placeholder="Buscar por nombre o localidad..." className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-500/10 shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            
            <button 
              onClick={toggleSelectAll}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center gap-2 font-bold text-xs uppercase tracking-widest ${selectedClientIds.size > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-400'}`}
            >
              {selectedClientIds.size === filteredClients.length && selectedClientIds.size > 0 ? <MinusSquare size={20} /> : <CheckSquare size={20} />}
              <span className="hidden sm:inline">Todos</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {selectedClientIds.size > 0 && (
              <button 
                onClick={() => setIsBroadcastModalOpen(true)}
                className="flex items-center justify-center space-x-2 bg-emerald-500 text-white px-8 py-4 rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-600 active:scale-95 transition-all animate-in zoom-in duration-300"
              >
                <Send size={20} /> 
                <span>Enviar a {selectedClientIds.size}</span>
              </button>
            )}

            <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-8 py-4 rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all">
              <Plus size={20} /> 
              <span>Nuevo Cliente</span>
            </button>
          </div>
        </div>

        {/* FILTRO RÁPIDO POR LOCALIDAD */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-slate-400 mr-2">
            <Filter size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Filtrar Localidad:</span>
          </div>
          <button 
            onClick={() => setSelectedLocationFilter('all')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${selectedLocationFilter === 'all' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
          >
            Todas ({clients.length})
          </button>
          {locations.map(loc => (
            <button 
              key={loc}
              onClick={() => setSelectedLocationFilter(loc)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${selectedLocationFilter === loc ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
            >
              {loc} ({clients.filter(c => c.location === loc).length})
            </button>
          ))}
        </div>
      </div>

      {/* LISTA DE CLIENTES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredClients.length > 0 ? filteredClients.map(c => (
          <ClientCard 
            key={c.id} 
            client={c} 
            isSelected={selectedClientIds.has(c.id)}
            onSelect={toggleClientSelection}
            clientHistory={transactions.filter(t => t.clientId === c.id)} 
            isExpanded={expandedHistory === c.id} 
            onExpand={setExpandedHistory} 
            onDeleteRequest={setClientToDelete} 
            onEditRequest={(client) => { setClientToEdit(client); setIsEditModalOpen(true); }} 
            onToggleStatus={(client) => onUpdateClient({...client, status: client.status === ClientStatus.ACTIVE ? ClientStatus.INACTIVE : ClientStatus.ACTIVE})} 
            onWhatsAppRequest={handleWhatsAppReminder} 
            onCobrarClick={(client, debt) => { 
              setClientToCobrar({client, debt}); 
              setCobroData({ 
                amount: debt.unpaidMonths[0]?.owed || client.monthlyFee, 
                selectedMonths: debt.unpaidMonths[0] ? [debt.unpaidMonths[0].month] : [], 
                date: new Date().toISOString().split('T')[0] 
              });
              setIsCobrarModalOpen(true); 
            }} 
          />
        )) : (
          <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
            <Users size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold">No se encontraron clientes con estos filtros.</p>
          </div>
        )}
      </div>

      {/* MODAL DIFUSIÓN MASIVA */}
      {isBroadcastModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
              <div className="flex items-center gap-3 text-emerald-800">
                <Users size={32} />
                <div>
                  <h3 className="text-2xl font-black tracking-tight">Difusión Masiva</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Enviando a {selectedClientIds.size} destinatarios</p>
                </div>
              </div>
              <button onClick={() => setIsBroadcastModalOpen(false)} className="text-emerald-400 hover:text-emerald-800 p-2 hover:bg-white rounded-2xl transition-all"><X size={24} /></button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mensaje Editable</label>
                <textarea 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 min-h-[200px] text-sm leading-relaxed"
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  placeholder="Escribe el mensaje aquí..."
                />
                <p className="text-[10px] text-slate-400 italic">Etiqueta disponible: <span className="font-bold text-indigo-500">__DIA__</span> (Día de cobro)</p>
              </div>

              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-start gap-3">
                <Info size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-800 font-medium uppercase font-black">
                  Se abrirán pestañas individuales de WhatsApp. ¡Asegúrate de permitir ventanas emergentes!
                </p>
              </div>

              <button 
                onClick={handleSendBroadcast}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <MessageCircle size={20} />
                <span>Iniciar Envío Programado</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL COBRAR DEUDA */}
      {isCobrarModalOpen && clientToCobrar && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
              <div>
                <h3 className="text-2xl font-black text-emerald-800 tracking-tight">Cobrar Deuda</h3>
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{clientToCobrar.client.name}</p>
              </div>
              <button onClick={() => setIsCobrarModalOpen(false)} className="text-emerald-400 hover:text-emerald-800 p-2 hover:bg-white rounded-2xl transition-all"><X size={24} /></button>
            </div>
            <form onSubmit={handleCobroSubmit} className="p-10 space-y-6">
              
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Meses Pendientes</label>
                <button type="button" onClick={selectAllMonths} className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 uppercase hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-all border border-indigo-100">
                  <ListChecks size={14} /> Seleccionar Todos
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1 hide-scrollbar">
                {clientToCobrar.debt.unpaidMonths.map((m: any) => {
                  const isSelected = cobroData.selectedMonths.includes(m.month);
                  return (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() => toggleMonthSelection(m.month)}
                      className={`flex flex-col p-3 rounded-2xl border transition-all text-left group ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[8px] font-black uppercase tracking-widest ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                          {getMonthName(m.month).slice(0, 3)}
                        </span>
                        {isSelected ? <Check size={12} strokeWidth={3} /> : <Square size={12} className="opacity-20 group-hover:opacity-100 transition-opacity" />}
                      </div>
                      <span className="text-xs font-black tracking-tight">S/ {m.owed}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Monto (S/)</label>
                  <input required type="number" readOnly={cobroData.selectedMonths.length > 1} className={`w-full px-5 py-4 border rounded-2xl outline-none font-bold ${cobroData.selectedMonths.length > 1 ? 'bg-slate-100 text-slate-400' : 'bg-slate-50'}`} value={cobroData.amount} onChange={e => setCobroData({...cobroData, amount: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha</label>
                  <input required type="date" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={cobroData.date} onChange={e => setCobroData({...cobroData, date: e.target.value})} />
                </div>
              </div>

              <button type="submit" disabled={cobroData.selectedMonths.length === 0} className={`w-full py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl ${cobroData.selectedMonths.length > 0 ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-200 text-slate-400'}`}>Confirmar Cobro</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NUEVO CLIENTE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Nuevo Cliente</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 p-2 hover:bg-white rounded-2xl transition-all"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                <input required type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Localidad</label>
                  <input required type="text" list="existing-locations" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={newClient.location} onChange={e => setNewClient({...newClient, location: e.target.value})} placeholder="Ej: Salinas Sur" />
                  <datalist id="existing-locations">
                    {locations.map(l => <option key={l} value={l} />)}
                  </datalist>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">WhatsApp</label>
                  <input required type="tel" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cuota Mensual (S/)</label>
                  <input required type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" value={newClient.monthlyFee || ''} onChange={e => setNewClient({...newClient, monthlyFee: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Día Cobro</label>
                  <input required type="number" min="1" max="31" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-center font-bold" value={newClient.reminderDay || ''} onChange={e => setNewClient({...newClient, reminderDay: Number(e.target.value)})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-indigo-700 transition-all mt-4">Guardar Cliente</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CLIENTE */}
      {isEditModalOpen && clientToEdit && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Editar Perfil</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-800 p-2 hover:bg-white rounded-2xl transition-all"><X size={24} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre</label>
                <input required type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={clientToEdit.name} onChange={e => setClientToEdit({...clientToEdit, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Localidad</label>
                  <input required type="text" list="existing-locations" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={clientToEdit.location} onChange={e => setClientToEdit({...clientToEdit, location: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cuota Mensual</label>
                  <input required type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" value={clientToEdit.monthlyFee} onChange={e => setClientToEdit({...clientToEdit, monthlyFee: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Día Cobro</label>
                  <input required type="number" min="1" max="31" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-center font-bold" value={clientToEdit.reminderDay} onChange={e => setClientToEdit({...clientToEdit, reminderDay: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Estado</label>
                  <select className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm" value={clientToEdit.status} onChange={e => setClientToEdit({...clientToEdit, status: e.target.value as ClientStatus})}>
                    <option value={ClientStatus.ACTIVE}>ACTIVO</option>
                    <option value={ClientStatus.INACTIVE}>INACTIVO</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-indigo-700 transition-all mt-4">Guardar Cambios</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR CLIENTE */}
      {clientToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 animate-in zoom-in duration-300 text-center">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">¿Eliminar cliente?</h3>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
              Eliminarás permanentemente a <strong>{clientToDelete.name}</strong>.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => { onDeleteClient(clientToDelete.id); setClientToDelete(null); }} className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-rose-700">Eliminar</button>
              <button onClick={() => setClientToDelete(null)} className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-slate-200">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsList;
