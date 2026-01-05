
import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  TrendingUp,
  CreditCard,
  BrainCircuit,
  Menu,
  Bell,
  BellOff,
  Palette,
  Loader2
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import ClientsList from './components/ClientsList';
import TransactionsList from './components/TransactionsList';
import { Client, Transaction, TransactionType, ClientStatus } from './types';

const AIChat = lazy(() => import('./components/AIChat'));
const LogoStudio = lazy(() => import('./components/LogoStudio'));

const INITIAL_CLIENTS: Client[] = [
  { id: '1', name: 'Juan Pérez', email: 'juan@example.com', phone: '123-456-789', status: ClientStatus.ACTIVE, monthlyFee: 150, reminderDay: 5, registrationDate: '2023-11-01', location: 'Salinas Sur' },
  { id: '2', name: 'Maria Garcia', email: 'maria@example.com', phone: '987-654-321', status: ClientStatus.ACTIVE, monthlyFee: 200, reminderDay: new Date().getDate(), registrationDate: '2024-01-01', location: 'Asia' },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', amount: 150, type: TransactionType.INCOME, date: '2023-11-01', category: 'Cuota Mensual', description: 'Juan Pérez - Nov', clientId: '1', clientName: 'Juan Pérez', forMonth: '2023-11' },
  { id: 't2', amount: 50, type: TransactionType.EXPENSE, date: '2023-11-05', category: 'Suministros', description: 'Papel y lapiceros' },
];

const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center h-64 space-y-4">
    <Loader2 className="animate-spin text-indigo-600" size={40} />
    <p className="text-slate-500 font-medium animate-pulse">Cargando módulo inteligente...</p>
  </div>
);

const App: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  
  const location = useLocation();
  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const savedClients = localStorage.getItem('finanza_clients');
    const savedTransactions = localStorage.getItem('finanza_transactions');
    if (savedClients) setClients(JSON.parse(savedClients));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
  }, []);

  useEffect(() => {
    localStorage.setItem('finanza_clients', JSON.stringify(clients));
    localStorage.setItem('finanza_transactions', JSON.stringify(transactions));
  }, [clients, transactions]);

  // Función para calcular meses entre dos fechas YYYY-MM
  const getMonthsBetween = (start: string, end: string) => {
    const months = [];
    let current = new Date(start + '-01');
    const last = new Date(end + '-01');
    while (current <= last) {
      months.push(current.toISOString().slice(0, 7));
      current.setMonth(current.getMonth() + 1);
    }
    return months;
  };

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (t.type === TransactionType.INCOME) income += t.amount;
      else expense += t.amount;
    }

    // Calcular deuda total de todos los clientes activos
    let totalDebt = 0;
    clients.forEach(client => {
      if (client.status === ClientStatus.INACTIVE) return;
      const monthsOwed = getMonthsBetween(client.registrationDate.slice(0, 7), currentMonth);
      monthsOwed.forEach(m => {
        const paidForMonth = transactions
          .filter(t => t.clientId === client.id && t.forMonth === m && t.type === TransactionType.INCOME)
          .reduce((sum, t) => sum + t.amount, 0);
        const debtForMonth = client.monthlyFee - paidForMonth;
        if (debtForMonth > 0) totalDebt += debtForMonth;
      });
    });

    return { totalIncome: income, totalExpenses: expense, balance: income - expense, totalDebt };
  }, [transactions, clients, currentMonth]);

  const addClient = useCallback((client: Client) => {
    setClients(prev => [...prev, client]);
  }, []);

  const updateClient = useCallback((updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  }, []);

  const deleteClient = useCallback((id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
  }, []);

  const addTransaction = useCallback((transaction: Transaction) => {
    setTransactions(prev => [transaction, ...prev]);
  }, []);

  const updateTransaction = useCallback((updatedTransaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification !== 'undefined') {
      const permission = await Notification.requestPermission();
      setNotificationStatus(permission);
    }
  }, []);

  const SidebarItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink
      to={to}
      onClick={() => setIsSidebarOpen(false)}
      className={({ isActive }) => `
        w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all
        ${isActive ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}
      `}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </NavLink>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center space-x-2 text-indigo-600 mb-8">
            <TrendingUp size={32} strokeWidth={2.5} />
            <span className="text-xl font-bold tracking-tight text-slate-800">YESQUEN_NET</span>
          </div>
          <nav className="space-y-2 flex-1">
            <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
            <SidebarItem to="/clients" icon={Users} label="Clientes" />
            <SidebarItem to="/transactions" icon={CreditCard} label="Transacciones" />
            <SidebarItem to="/ai" icon={BrainCircuit} label="Análisis AI" />
            <SidebarItem to="/logo-studio" icon={Palette} label="Logo Studio" />
          </nav>
          <div className="pt-6 border-t border-slate-100">
            <div className="bg-slate-50 p-4 rounded-xl">
              <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Tu Balance</p>
              <p className={`text-lg font-bold ${stats.balance >= 0 ? 'text-slate-800' : 'text-red-600'}`}>S/ {stats.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="flex-none bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-4 lg:px-8">
          <div className="flex items-center justify-between">
            <button className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md" onClick={() => setIsSidebarOpen(true)}><Menu size={24} /></button>
            <h1 className="text-xl font-semibold text-slate-800">{location.pathname === '/' ? 'Resumen General' : location.pathname.split('/')[1].toUpperCase()}</h1>
            <div className="flex items-center space-x-4">
               <button onClick={requestNotificationPermission} className={`p-2 rounded-lg transition-colors ${notificationStatus === 'granted' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                 {notificationStatus === 'granted' ? <Bell size={20} /> : <BellOff size={20} />}
               </button>
               <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">ADMIN</div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<Dashboard stats={stats} transactions={transactions} clients={clients} />} />
              <Route path="/clients" element={<ClientsList clients={clients} transactions={transactions} onAddClient={addClient} onAddTransaction={addTransaction} onUpdateClient={updateClient} onDeleteClient={deleteClient} />} />
              <Route path="/transactions/*" element={<TransactionsList transactions={transactions} clients={clients} onAddTransaction={addTransaction} onUpdateTransaction={updateTransaction} onDeleteTransaction={deleteTransaction} />} />
              <Route path="/ai" element={<AIChat stats={stats} transactions={transactions} clients={clients} />} />
              <Route path="/logo-studio" element={<LogoStudio />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default App;
