
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum ClientStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: ClientStatus;
  monthlyFee: number;
  reminderDay: number;
  registrationDate: string; // Fecha de inicio de contrato YYYY-MM-DD
  location: string; // Nueva propiedad: Localidad/Barrio
  lastPaymentMonth?: string;
}

export interface Transaction {
  id: string;
  clientId?: string;
  clientName?: string;
  amount: number;
  type: TransactionType;
  date: string;
  category: string;
  description: string;
  forMonth?: string; // Formato YYYY-MM al que corresponde el pago
}

export interface FinancialStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalDebt?: number; // Nueva estadística
}
