'use client';

import { useState } from 'react';
import { Send, Search, AlertCircle, CheckCircle2, Clock, MessageSquare } from 'lucide-react';

// Type definitions
interface TicketDetails {
  category: string;
  urgency: string;
  ai_analysis: string;
}

interface CreateTicketResponse {
  success: boolean;
  ticket_id: string;
  message: string;
  details: TicketDetails;
  next_steps: string;
}

interface Ticket {
  ticket_id: string;
  customer_name: string;
  customer_email: string;
  issue_description: string;
  category: string;
  urgency: string;
  ai_analysis: string;
  created_at: string;
  status: string;
}

interface QueryTicketResponse {
  success: boolean;
  ticket: Ticket;
  message?: string;
}

export default function SupportTicketDashboard() {
  const [activeTab, setActiveTab] = useState<'create' | 'query'>('create');
  const [loading, setLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<CreateTicketResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    issue_description: ''
  });

  const [ticketId, setTicketId] = useState<string>('');
  const [ticketDetails, setTicketDetails] = useState<Ticket | null>(null);

  const API_BASE = 'http://localhost:5678/webhook';

  const handleCreateTicket = async (): Promise<void> => {
  setLoading(true);
  setError(null);
  setResponse(null);

  try {
    // Call our Next.js API route instead of n8n directly
    const res = await fetch('/api/tickets/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    const data: CreateTicketResponse = await res.json();
    
    if (data.success) {
      setResponse(data);
      setFormData({ customer_name: '', customer_email: '', issue_description: '' });
    } else {
      setError(data.message || 'Failed to create ticket');
    }
  } catch (err: unknown) {
    setError('Network error. Please try again.');
  } finally {
    setLoading(false);
  }
};

  

  const handleQueryTicket = async (): Promise<void> => {
  setLoading(true);
  setError(null);
  setTicketDetails(null);

  try {
    // Call our Next.js API route
    const res = await fetch(`/api/tickets/query?ticket_id=${ticketId}`);
    const data: QueryTicketResponse = await res.json();
    
    if (data.success) {
      setTicketDetails(data.ticket);
    } else {
      setError(data.message || 'Ticket not found');
    }
  } catch (err: unknown) {
    setError('Network error. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const getUrgencyColor = (urgency: string | undefined): string => {
    switch (urgency?.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string | undefined): string => {
    switch (category?.toLowerCase()) {
      case 'bug': return '🐛';
      case 'feature': return '✨';
      case 'question': return '❓';
      default: return '📋';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎫 AI Support Ticket System
          </h1>
          <p className="text-gray-600">
            Powered by n8n + Google Gemini AI
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('create')}
              className={`flex-1 py-4 px-6 font-medium transition-colors ${
                activeTab === 'create'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <MessageSquare className="inline-block mr-2 w-5 h-5" />
              Create Ticket
            </button>
            <button
              onClick={() => setActiveTab('query')}
              className={`flex-1 py-4 px-6 font-medium transition-colors ${
                activeTab === 'query'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Search className="inline-block mr-2 w-5 h-5" />
              Query Ticket
            </button>
          </div>

          {activeTab === 'create' && (
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    className="w-full px-4  text-gray-700 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    className="w-full px-4 py-2 border text-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Describe Your Issue * (minimum 10 characters)
                  </label>
                  <textarea
                    value={formData.issue_description}
                    onChange={(e) => setFormData({ ...formData, issue_description: e.target.value })}
                    className="w-full px-4 py-2  text-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-32 resize-none"
                    placeholder="Please describe your issue in detail..."
                  />
                </div>

                <button
                  onClick={handleCreateTicket}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Clock className="animate-spin w-5 h-5" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Submit Ticket
                    </>
                  )}
                </button>
              </div>

              {response && (
                <div className="mt-6 bg-green-50 border-2 border-green-200 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-green-900 text-lg mb-2">
                        Ticket Created Successfully!
                      </h3>
                      <div className="space-y-2 text-sm">
                        <p className="bg-white px-3 py-2 rounded border border-green-200">
                          <strong>Ticket ID:</strong> 
                          <code className="ml-2 font-mono text-green-700">{response.ticket_id}</code>
                        </p>
                        <div className="flex gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(response.details.urgency)}`}>
                            {response.details.urgency?.toUpperCase()} PRIORITY
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-medium border bg-blue-50 text-blue-700 border-blue-200">
                            {getCategoryIcon(response.details.category)} {response.details.category?.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-3">
                          <strong>AI Analysis:</strong> {response.details.ai_analysis}
                        </p>
                        <p className="text-gray-700 bg-blue-50 p-3 rounded border border-blue-200 mt-2">
                          <strong>Next Steps:</strong> {response.next_steps}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900">Error</h3>
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'query' && (
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ticket ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ticketId}
                      onChange={(e) => setTicketId(e.target.value)}
                      className="flex-1  text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="TKT-1234567890-ABCDE"
                    />
                    <button
                      onClick={handleQueryTicket}
                      disabled={loading}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {loading ? (
                        <Clock className="animate-spin w-5 h-5" />
                      ) : (
                        <>
                          <Search className="w-5 h-5" />
                          Search
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {ticketDetails && (
                <div className="mt-6 bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
                    <h3 className="font-semibold text-lg">Ticket Details</h3>
                    <p className="text-blue-100 text-sm font-mono">{ticketDetails.ticket_id}</p>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Customer</p>
                        <p className="font-medium">{ticketDetails.customer_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{ticketDetails.customer_email}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(ticketDetails.urgency)}`}>
                        {ticketDetails.urgency?.toUpperCase()} PRIORITY
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium border bg-blue-50 text-blue-700 border-blue-200">
                        {getCategoryIcon(ticketDetails.category)} {ticketDetails.category?.toUpperCase()}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-700 border-gray-300">
                        {ticketDetails.status?.toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Issue Description</p>
                      <p className="text-gray-800 bg-gray-50 p-3 rounded border">
                        {ticketDetails.issue_description}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">AI Analysis</p>
                      <p className="text-gray-800 bg-blue-50 p-3 rounded border border-blue-200">
                        {ticketDetails.ai_analysis}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Created</p>
                      <p className="font-medium">{new Date(ticketDetails.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900">Error</h3>
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="text-center text-gray-600 text-sm">
          <p>Built with Next.js, n8n, and Google Gemini AI</p>
        </div>
      </div>
    </div>
  );
}