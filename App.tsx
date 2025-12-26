import React, { useState, useEffect } from 'react';
import { Plus, FileText, TrendingUp, AlertCircle, DollarSign, Calendar, Edit2, Trash2, Check, X, Download, BarChart3 } from 'lucide-react';

import { apiService } from './services/api';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [company, setCompany] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  // Auth placeholder (using a test user/company for now)
  const TEST_COMPANY_ID = 'test-id';

  useEffect(() => {
    const loadData = async () => {
      try {
        const invoicesData = await apiService.get(`/invoices?companyId=${TEST_COMPANY_ID}`);
        const expensesData = await apiService.get(`/expenses?companyId=${TEST_COMPANY_ID}`);
        const clientsData = await apiService.get(`/contacts?companyId=${TEST_COMPANY_ID}`);
        
        setInvoices(invoicesData);
        setExpenses(expensesData);
        setClients(clientsData);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  const openModal = (type: string, item: any = null) => {
    setModalType(type);
    setEditingId(item?.id || null);
    
    if (type === 'invoice') {
      setFormData(item || {
        number: `F-${Date.now()}`,
        client: '',
        concept: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: '',
        status: 'pending',
        iva: '21'
      });
    } else if (type === 'expense') {
      setFormData(item || {
        concept: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'supplies',
        deductible: true
      });
    } else if (type === 'client') {
      setFormData(item || {
        name: '',
        email: '',
        phone: '',
        cif: '',
        address: ''
      });
    }
    
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (modalType === 'invoice') {
        const payload = { ...formData, companyId: TEST_COMPANY_ID };
        await apiService.post('/invoices', payload);
      } else if (modalType === 'expense') {
        const payload = { ...formData, companyId: TEST_COMPANY_ID };
        await apiService.post('/expenses', payload);
      } else if (modalType === 'client') {
        const payload = { ...formData, companyId: TEST_COMPANY_ID, type: 'client' };
        await apiService.post('/contacts', payload);
      }
      
      closeModal();
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };


  // Cálculos del dashboard
  const totalInvoiced = invoices.reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);
  const totalPaid = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);
  const totalPending = invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);
  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const deductibleExpenses = expenses.filter(exp => exp.deductible).reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const netProfit = totalPaid - totalExpenses;
  const estimatedTax = netProfit > 0 ? netProfit * 0.21 : 0;
  const overdueInvoices = invoices.filter(inv => 
    inv.status === 'pending' && new Date(inv.dueDate) < new Date()
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-800">Total Facturado</span>
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-900">{totalInvoiced.toFixed(2)}€</div>
          <div className="text-xs text-blue-700 mt-1">{invoices.length} facturas</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-green-800">Cobrado</span>
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-green-900">{totalPaid.toFixed(2)}€</div>
          <div className="text-xs text-green-700 mt-1">{invoices.filter(i => i.status === 'paid').length} pagadas</div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-xl border border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-amber-800">Pendiente</span>
            <AlertCircle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-bold text-amber-900">{totalPending.toFixed(2)}€</div>
          <div className="text-xs text-amber-700 mt-1">{invoices.filter(i => i.status === 'pending').length} por cobrar</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-800">Beneficio Neto</span>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-purple-900">{netProfit.toFixed(2)}€</div>
          <div className="text-xs text-purple-700 mt-1">Ingresos - Gastos</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-gray-700" />
            Resumen Fiscal
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Total Gastos</span>
              <span className="font-semibold text-gray-900">{totalExpenses.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Gastos Deducibles</span>
              <span className="font-semibold text-green-700">{deductibleExpenses.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Base Imponible</span>
              <span className="font-semibold text-gray-900">{netProfit.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center py-3 bg-blue-50 px-4 rounded-lg">
              <span className="text-sm font-medium text-blue-900">IVA Estimado (21%)</span>
              <span className="font-bold text-blue-900">{estimatedTax.toFixed(2)}€</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
            Facturas Vencidas
          </h3>
          {overdueInvoices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Check className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <p>No hay facturas vencidas</p>
            </div>
          ) : (
            <div className="space-y-3">
              {overdueInvoices.map(inv => (
                <div key={inv.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <div className="font-medium text-gray-900">{inv.number}</div>
                    <div className="text-sm text-gray-600">{inv.client}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-red-700">{inv.amount}€</div>
                    <div className="text-xs text-red-600">Vencida: {inv.dueDate}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderInvoices = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Facturas</h2>
        <button
          onClick={() => openModal('invoice')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nueva Factura
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Número</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Cliente</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Concepto</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Importe</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Fecha</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Vencimiento</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.map(invoice => (
                <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{invoice.number}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{invoice.client}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{invoice.concept}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{invoice.amount}€</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{invoice.date}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{invoice.dueDate}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                        invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                        invoice.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-800">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-800">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold flex items-center">
            <TrendingUp className="w-8 h-8 mr-2 text-blue-400" />
            GestiónPro
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <BarChart3 className="w-5 h-5 mr-3" /> Dashboard
          </button>
          <button onClick={() => setActiveTab('invoices')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'invoices' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <FileText className="w-5 h-5 mr-3" /> Facturas
          </button>
          <button onClick={() => setActiveTab('expenses')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'expenses' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <DollarSign className="w-5 h-5 mr-3" /> Gastos
          </button>
          <button onClick={() => setActiveTab('clients')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'clients' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <Plus className="w-5 h-5 mr-3" /> Clientes
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'invoices' && renderInvoices()}
        {/* Placeholder for other tabs */}
      </main>

      {/* Modal Placeholder */}
      {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl p-8 max-w-lg w-full">
                  <h2 className="text-xl font-bold mb-4">Modal {modalType}</h2>
                  <button onClick={closeModal} className="mt-4 bg-gray-200 px-4 py-2 rounded">Cerrar</button>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;
