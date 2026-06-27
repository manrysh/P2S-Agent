/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Plus, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  Send, 
  Camera, 
  ClipboardList, 
  Check, 
  AlertCircle,
  Eye,
  MessageSquare,
  User,
  MapPin,
  ChevronRight,
  Info,
  Trash2,
  FileText
} from 'lucide-react';
import { CatProfile, Booking, SitterLog, Activity, ChatMessage } from './types';
import ExecutiveDashboard from './components/ExecutiveDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<'parent' | 'sitter' | 'boardroom'>('parent');
  
  // Data State
  const [cats, setCats] = useState<CatProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [sitterLog, setSitterLog] = useState<SitterLog | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  
  // Form/Input States
  const [newCatName, setNewCatName] = useState('');
  const [newCatBreed, setNewCatBreed] = useState('');
  const [newCatAge, setNewCatAge] = useState<number>(2);
  const [newCatFood, setNewCatFood] = useState('');
  const [newCatLitter, setNewCatLitter] = useState('');
  const [newCatMedical, setNewCatMedical] = useState('');
  const [newCatPersonality, setNewCatPersonality] = useState('');
  const [newCatEmergency, setNewCatEmergency] = useState('');
  const [newCatVet, setNewCatVet] = useState('');
  const [newCatPhoto, setNewCatPhoto] = useState('https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=400');
  const [showAddCatModal, setShowAddCatModal] = useState(false);

  // New Booking States
  const [bookingCats, setBookingCats] = useState<string[]>([]);
  const [bookingDate, setBookingDate] = useState('2026-06-28');
  const [bookingTime, setBookingTime] = useState('14:00');
  const [bookingDuration, setBookingDuration] = useState<number>(1);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);

  // Chat Input State
  const [newMessageText, setNewMessageText] = useState('');
  
  // Sitter Tool Logging States
  const [activityType, setActivityType] = useState<string>('Feeding');
  const [activityNote, setActivityNote] = useState('');
  const [activityPhoto, setActivityPhoto] = useState('');
  const [sitterGeneralNotes, setSitterGeneralNotes] = useState('');

  // Status/Error Messages
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSuccess, setApiSuccess] = useState<string | null>(null);

  // Auto scroll chat
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Standard preset pictures of cats for easy profile creation
  const catPhotoPresets = [
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400"
  ];

  // Load initial data
  useEffect(() => {
    fetchCats();
    fetchBookings();
  }, []);

  // Poll chat messages and active booking logs if an active session exists
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (selectedBooking) {
      fetchSitterLog(selectedBooking.id);
      fetchChat(selectedBooking.id);
      
      interval = setInterval(() => {
        fetchChat(selectedBooking.id);
        fetchSitterLog(selectedBooking.id);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [selectedBooking]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    if (type === 'success') {
      setApiSuccess(message);
      setTimeout(() => setApiSuccess(null), 5000);
    } else {
      setApiError(message);
      setTimeout(() => setApiError(null), 6000);
    }
  };

  const fetchCats = async () => {
    try {
      const res = await fetch('/api/cats');
      if (res.ok) {
        const data = await res.json();
        setCats(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
        // Default select the first active/assigned or first booking overall
        if (data.length > 0 && !selectedBooking) {
          const active = data.find((b: Booking) => b.status === 'assigned' || b.status === 'checked_in') || data[0];
          setSelectedBooking(active);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSitterLog = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/sitter-log/${bookingId}`);
      if (res.ok) {
        const data = await res.json();
        setSitterLog(data);
        setSitterGeneralNotes(data.notes || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchChat = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/chat/${bookingId}`);
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      const res = await fetch('/api/cats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCatName,
          breed: newCatBreed,
          age: newCatAge,
          foodInstructions: newCatFood,
          litterHabits: newCatLitter,
          medicalNeeds: newCatMedical,
          personality: newCatPersonality,
          photoUrl: newCatPhoto,
          emergencyContact: newCatEmergency,
          vetInfo: newCatVet
        })
      });

      if (res.ok) {
        showNotification('success', `Purrfect! ${newCatName}'s secure profile has been created.`);
        fetchCats();
        setShowAddCatModal(false);
        // Reset form
        setNewCatName('');
        setNewCatBreed('');
        setNewCatAge(2);
        setNewCatFood('');
        setNewCatLitter('');
        setNewCatMedical('');
        setNewCatPersonality('');
        setNewCatEmergency('');
        setNewCatVet('');
      } else {
        showNotification('error', 'Failed to add cat profile. Please try again.');
      }
    } catch (e) {
      showNotification('error', 'Network error while adding cat profile.');
    }
  };

  const handleDeleteCat = async (catId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name}'s profile?`)) return;
    try {
      const res = await fetch(`/api/cats/${catId}`, { method: 'DELETE' });
      if (res.ok) {
        showNotification('success', `${name}'s profile has been removed.`);
        fetchCats();
      }
    } catch (e) {
      showNotification('error', 'Failed to remove cat profile.');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingCats.length === 0) {
      showNotification('error', 'Please select at least one cat for sitting!');
      return;
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          catIds: bookingCats,
          dates: bookingDate,
          startTime: bookingTime,
          duration: bookingDuration
        })
      });

      if (res.ok) {
        const newB = await res.json();
        showNotification('success', 'Booking requested successfully! Marcus Vance has been auto-assigned.');
        fetchBookings();
        setSelectedBooking(newB);
        setBookingCats([]);
        setShowNewBookingModal(false);
      } else {
        showNotification('error', 'Failed to create booking.');
      }
    } catch (e) {
      showNotification('error', 'Network error during booking.');
    }
  };

  const handleCheckIn = async () => {
    if (!selectedBooking) return;
    try {
      const res = await fetch(`/api/sitter-log/${selectedBooking.id}/check-in`, {
        method: 'POST'
      });
      if (res.ok) {
        showNotification('success', 'Checked In securely. Verification report initiated.');
        fetchBookings();
        fetchSitterLog(selectedBooking.id);
      }
    } catch (e) {
      showNotification('error', 'Error during sitter check-in.');
    }
  };

  const handleCheckOut = async () => {
    if (!selectedBooking) return;
    try {
      const res = await fetch(`/api/sitter-log/${selectedBooking.id}/check-out`, {
        method: 'POST'
      });
      if (res.ok) {
        showNotification('success', 'Checked Out. Marcus Vance has safely locked the premises.');
        fetchBookings();
        fetchSitterLog(selectedBooking.id);
      }
    } catch (e) {
      showNotification('error', 'Error during sitter check-out.');
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    if (!activityNote.trim()) return;

    try {
      const res = await fetch(`/api/sitter-log/${selectedBooking.id}/activity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: activityType,
          note: activityNote,
          photoUrl: activityPhoto || undefined
        })
      });

      if (res.ok) {
        showNotification('success', `Logged verified event: ${activityType}`);
        setActivityNote('');
        setActivityPhoto('');
        fetchSitterLog(selectedBooking.id);
      }
    } catch (e) {
      showNotification('error', 'Error logging activity.');
    }
  };

  const handleSaveSitterNotes = async () => {
    if (!selectedBooking) return;
    try {
      const res = await fetch(`/api/sitter-log/${selectedBooking.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: sitterGeneralNotes })
      });
      if (res.ok) {
        showNotification('success', 'Sitter general observations saved.');
        fetchSitterLog(selectedBooking.id);
      }
    } catch (e) {
      showNotification('error', 'Failed to save notes.');
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent, sender: 'parent' | 'sitter') => {
    e.preventDefault();
    if (!selectedBooking || !newMessageText.trim()) return;

    try {
      const res = await fetch(`/api/chat/${selectedBooking.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender,
          text: newMessageText
        })
      });

      if (res.ok) {
        setNewMessageText('');
        fetchChat(selectedBooking.id);
      }
    } catch (e) {
      showNotification('error', 'Failed to send message.');
    }
  };

  const handleCompileAIReport = async () => {
    if (!selectedBooking) return;
    setIsGeneratingReport(true);
    showNotification('success', 'Contacting Pawsure AI Audit Agent... Reading physical logs and synthesizing health data.');

    try {
      const res = await fetch(`/api/generate-report/${selectedBooking.id}`, {
        method: 'POST'
      });

      if (res.ok) {
        const data = await res.json();
        showNotification('success', 'AI Report generated! Delivering to client portal.');
        fetchBookings();
      } else {
        const errData = await res.json();
        showNotification('error', errData.error || 'Failed to generate report. Make sure you checked in first.');
      }
    } catch (e) {
      showNotification('error', 'A gateway timeout or network error occurred with Gemini.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div id="pawsure_app" className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Alerts */}
      {apiError && (
        <div id="alert_error" className="fixed top-4 right-4 z-50 max-w-md bg-rose-50 border-l-4 border-rose-500 p-4 rounded shadow-lg text-rose-800 animate-slide-in flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">System Notice</h4>
            <p className="text-xs mt-1 leading-relaxed">{apiError}</p>
          </div>
        </div>
      )}
      {apiSuccess && (
        <div id="alert_success" className="fixed top-4 right-4 z-50 max-w-md bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded shadow-lg text-emerald-800 animate-slide-in flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Pawsure Assured</h4>
            <p className="text-xs mt-1 leading-relaxed">{apiSuccess}</p>
          </div>
        </div>
      )}

      {/* Main Header / Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-indigo-100 shadow-md">
                <Heart className="w-6 h-6 fill-white" />
              </div>
              <div>
                <span className="font-display font-black text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
                  Pawsure <span className="text-indigo-600 font-bold text-xs bg-indigo-50 px-2 py-0.5 rounded-full tracking-wider border border-indigo-100">AI</span>
                </span>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Peace of Mind, Powered by AI</p>
              </div>
            </div>

            {/* Portal Tab Switcher */}
            <nav className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
              <button
                id="tab_parent"
                onClick={() => setActiveTab('parent')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'parent' 
                    ? 'bg-white text-indigo-700 shadow-sm font-bold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                🏡 Parent Portal
              </button>
              <button
                id="tab_sitter"
                onClick={() => setActiveTab('sitter')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                  activeTab === 'sitter' 
                    ? 'bg-white text-pink-700 shadow-sm font-bold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <User className="w-3.5 h-3.5 text-pink-500" />
                🐈 Sitter Verified Tool
              </button>
              <button
                id="tab_boardroom"
                onClick={() => setActiveTab('boardroom')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'boardroom' 
                    ? 'bg-white text-slate-950 shadow-sm font-bold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                📊 Boardroom Strategy
              </button>
            </nav>
            
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ================================== TAB 1: PARENT PORTAL ================================== */}
        {activeTab === 'parent' && (
          <div id="parent_view" className="space-y-8 animate-fade-in">
            
            {/* Header with quick action */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <h1 className="text-2xl font-bold font-display text-slate-900">Welcome back, Pet Parent!</h1>
                <p className="text-sm text-slate-500">Manage your cats, schedule visits, and access detailed health audits compiled by Pawsure AI.</p>
              </div>
              <div className="flex gap-3">
                <button
                  id="btn_add_cat_trigger"
                  onClick={() => setShowAddCatModal(true)}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition"
                >
                  <Plus className="w-4 h-4 text-indigo-600" />
                  Add Cat Profile
                </button>
                <button
                  id="btn_book_trigger"
                  onClick={() => setShowNewBookingModal(true)}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition"
                >
                  <Calendar className="w-4 h-4" />
                  Schedule Premium Visit
                </button>
              </div>
            </div>

            {/* Quick Informative Info banner */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex gap-4 items-start">
              <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-indigo-950">Intelligent At-Home Quality Control System</h4>
                <p className="text-indigo-800 leading-relaxed mt-1">
                  Pawsure AI operates as an active supervisor. Every visit begins with a GPS and instruction verification, logs food intake, medical treatments, emotional behavior checklists, and litter audits. At checkout, our <strong>Gemini-3.5-flash agent</strong> parses raw metrics to compile professional-grade reports.
                </p>
              </div>
            </div>

            {/* Two-Column Parent Dashboard: Cats Profiles & Bookings list */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Cats List Section */}
              <div className="lg:col-span-1 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold font-display text-slate-900 flex items-center gap-2">
                    <span>🐈</span> Your Family Members ({cats.length})
                  </h3>
                </div>

                <div className="space-y-4">
                  {cats.map((cat) => (
                    <div key={cat.id} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition">
                      <div className="h-44 bg-slate-100 relative">
                        <img 
                          src={cat.photoUrl} 
                          alt={cat.name} 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-700 border border-slate-100">
                          {cat.breed}
                        </div>
                        <button
                          onClick={() => handleDeleteCat(cat.id, cat.name)}
                          className="absolute bottom-3 right-3 p-1.5 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 border border-red-100/50 transition"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      
                      <div className="p-4 space-y-3">
                        <div className="flex justify-between items-baseline">
                          <h4 className="font-bold text-slate-900 text-base">{cat.name}</h4>
                          <span className="text-xs font-medium text-slate-500">{cat.age} years old</span>
                        </div>

                        <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                          <div>
                            <span className="font-bold text-slate-700 block">🥣 Feeding instructions:</span>
                            <span className="text-slate-600 block italic">{cat.foodInstructions}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-700 block">🩺 Medical Needs:</span>
                            <span className="text-slate-600 block italic">{cat.medicalNeeds || 'None'}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-700 block">🎭 Personality Quirks:</span>
                            <span className="text-slate-600 block">{cat.personality}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {cats.length === 0 && (
                    <div className="text-center py-12 px-4 bg-white rounded-xl border border-dashed border-slate-300">
                      <p className="text-xs text-slate-500 italic">No cat profiles created yet.</p>
                      <button
                        onClick={() => setShowAddCatModal(true)}
                        className="mt-3 text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-100 font-bold hover:bg-indigo-100 transition"
                      >
                        Add Your First Cat
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Bookings Section */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold font-display text-slate-900 flex items-center gap-2">
                    <span>📅</span> Booking Activity & Active Care Sessions
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left list of bookings */}
                  <div className="space-y-4">
                    {bookings.map((booking) => {
                      const catsNamesStr = booking.catIds
                        .map(id => cats.find(c => c.id === id)?.name || id)
                        .join(", ");
                      const isSelected = selectedBooking?.id === booking.id;

                      return (
                        <button
                          key={booking.id}
                          onClick={() => setSelectedBooking(booking)}
                          className={`w-full text-left p-4 rounded-xl border transition-all ${
                            isSelected 
                              ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-400' 
                              : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                              ID: {booking.id.substring(0, 15)}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              booking.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                              booking.status === 'checked_in' ? 'bg-pink-100 text-pink-800 animate-pulse' :
                              booking.status === 'assigned' ? 'bg-amber-100 text-amber-800' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {booking.status === 'completed' ? 'Report Ready' :
                               booking.status === 'checked_in' ? 'Active In-Home' :
                               booking.status === 'assigned' ? 'Sitter Assigned' :
                               'Pending Sitter'}
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-900 text-sm mt-3">Sitting for {catsNamesStr}</h4>
                          
                          <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-indigo-500" /> {booking.dates}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-500" /> {booking.startTime} ({booking.duration} hr)</span>
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100 text-xs">
                            <span className="text-slate-600 font-medium">Sitter: {booking.sitterName || 'Auto assigning'}</span>
                            <span className="font-bold text-slate-900">${booking.price.toFixed(2)}</span>
                          </div>
                        </button>
                      );
                    })}

                    {bookings.length === 0 && (
                      <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                        <p className="text-xs text-slate-500 italic">No bookings scheduled.</p>
                      </div>
                    )}
                  </div>

                  {/* Right selected booking report view */}
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6">
                    {selectedBooking ? (
                      <>
                        <div className="border-b border-slate-100 pb-4">
                          <span className="text-[10px] font-mono text-indigo-600 uppercase tracking-wider font-bold">ACTIVE ASSURANCE GATEWAY</span>
                          <h3 className="font-bold text-slate-950 text-base mt-1">Care Summary & AI Reports</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Booking ID: {selectedBooking.id}</p>
                        </div>

                        {/* Booking Status Progress */}
                        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-100 space-y-3">
                          <h5 className="text-xs font-bold text-slate-700">Verification Steps Completed</h5>
                          
                          <div className="space-y-2 text-xs">
                            <div className="flex items-center gap-2">
                              {selectedBooking.status === 'checked_in' || selectedBooking.status === 'completed' ? (
                                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-slate-400 flex-shrink-0"></div>
                              )}
                              <span className="text-slate-700">GPS & Pre-service protocol check</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {selectedBooking.status === 'completed' || (sitterLog && sitterLog.activities.length > 1) ? (
                                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-slate-400 flex-shrink-0"></div>
                              )}
                              <span className="text-slate-700">Activity and feed metrics validation</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {selectedBooking.status === 'completed' ? (
                                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-slate-400 flex-shrink-0"></div>
                              )}
                              <span className="text-slate-700">AI Daily Health & Emotional compilation</span>
                            </div>
                          </div>
                        </div>

                        {/* AI Report View */}
                        <div>
                          {selectedBooking.status === 'completed' && selectedBooking.reportText ? (
                            <div className="space-y-4">
                              <div className="flex justify-between items-center bg-emerald-50 text-emerald-800 px-3.5 py-2 rounded-lg border border-emerald-100 text-xs">
                                <span className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="w-4 h-4" /> SECURE AI REPORT DELIVERED</span>
                                <span className="font-mono text-[10px] bg-emerald-100 px-1.5 py-0.5 rounded">100% Verified</span>
                              </div>
                              
                              <div className="p-4 bg-indigo-950/5 text-slate-800 rounded-xl border border-indigo-950/10 text-xs max-h-96 overflow-y-auto font-sans leading-relaxed space-y-4 whitespace-pre-wrap">
                                {selectedBooking.reportText}
                              </div>
                            </div>
                          ) : selectedBooking.status === 'checked_in' ? (
                            <div className="text-center py-8 bg-pink-50 text-pink-900 border border-pink-100 rounded-xl space-y-3">
                              <span className="inline-block p-2 bg-pink-100 rounded-full text-pink-600 animate-ping">●</span>
                              <h4 className="font-bold text-sm">Sitter is Active in Your Home</h4>
                              <p className="text-xs text-pink-700 max-w-xs mx-auto leading-relaxed px-4">
                                Marcus is checking food levels, scrubbing bowls, and engaging in play sessions. At conclusion, checkout will trigger the Pawsure AI audit report.
                              </p>
                              
                              <div className="pt-2 px-4">
                                <button
                                  onClick={() => setActiveTab('sitter')}
                                  className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 px-3 rounded-lg text-xs shadow transition flex items-center justify-center gap-1.5"
                                >
                                  <ClipboardList className="w-4 h-4" /> Sim Sitter Tool & Submit Logs
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-10 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs space-y-2">
                              <AlertCircle className="w-7 h-7 mx-auto text-slate-400" />
                              <h4 className="font-semibold text-slate-700">No Report Compiled Yet</h4>
                              <p className="max-w-xs mx-auto leading-relaxed px-4 text-[11px]">
                                This visit is scheduled to begin. Once the sitter completes the session, the AI health and emotion report will be generated.
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Sitter to Parent Communication Panel */}
                        {selectedBooking && (
                          <div className="border-t border-slate-100 pt-5 space-y-4">
                            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <MessageSquare className="w-4 h-4 text-indigo-500" /> Secure Sitter Chat Channel
                            </h4>

                            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 max-h-48 overflow-y-auto space-y-3">
                              {chatMessages.length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic text-center py-4">No communication logs for this booking yet.</p>
                              ) : (
                                chatMessages.map(msg => (
                                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'parent' ? 'items-end' : 'items-start'}`}>
                                    <div className={`p-2.5 rounded-lg text-xs max-w-[85%] ${
                                      msg.sender === 'parent' 
                                        ? 'bg-indigo-600 text-white rounded-br-none' 
                                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                                    }`}>
                                      <p>{msg.text}</p>
                                    </div>
                                    <span className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-wide font-medium">
                                      {msg.sender === 'parent' ? 'You' : (selectedBooking.sitterName || 'Sitter')}
                                    </span>
                                  </div>
                                ))
                              )}
                              <div ref={chatEndRef} />
                            </div>

                            <form onSubmit={(e) => handleSendChatMessage(e, 'parent')} className="flex gap-2">
                              <input
                                type="text"
                                value={newMessageText}
                                onChange={(e) => setNewMessageText(e.target.value)}
                                placeholder="Message Marcus Vance..."
                                className="flex-grow border border-slate-300 rounded-lg text-xs px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                              />
                              <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition shadow-sm"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </form>
                          </div>
                        )}

                      </>
                    ) : (
                      <div className="text-center py-16 text-slate-400 text-xs">
                        Select a booking to view active care logs and reports.
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ================================== TAB 2: SITTER VERIFIED TOOL ================================== */}
        {activeTab === 'sitter' && (
          <div id="sitter_view" className="space-y-8 animate-fade-in">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <span className="px-2.5 py-0.5 bg-pink-50 text-pink-700 border border-pink-100 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  SITTER VERIFICATION WORKSPACE
                </span>
                <h1 className="text-2xl font-bold font-display text-slate-900 mt-1">In-Home Care Compliance Panel</h1>
                <p className="text-sm text-slate-500">Provide real-time tracking, log food levels, submit playtime details, and run AI health report generation.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">Sitter Profile:</span>
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                  <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-700 font-bold text-xs flex items-center justify-center">M</div>
                  <span className="text-xs font-bold text-slate-800">Marcus Vance</span>
                </div>
              </div>
            </div>

            {/* Quick Sitter info alert */}
            <div className="bg-pink-50 border border-pink-100 rounded-2xl p-4 flex gap-4 items-start">
              <div className="p-2 bg-pink-100 text-pink-700 rounded-xl">
                <Info className="w-5 h-5" />
              </div>
              <div className="text-xs text-pink-950">
                <h4 className="font-bold">Simulated Sitter Workspace Instructions</h4>
                <p className="mt-1 leading-relaxed">
                  Use this screen to test how the physical cat-sitter records activities from the pet parent's home! You can <strong>Check-In</strong>, log physical activities (e.g. food delivery, medication, litter updates), upload mock verification photographs, and finally <strong>Compile the AI Report</strong> which queries Gemini to audit and review the visit.
                </p>
              </div>
            </div>

            {/* Sitter Workspace grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Sitter Control Core */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Active Visit Selector */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold font-display text-slate-900">Select Active Booking Instance</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {bookings.map(booking => {
                      const isSelected = selectedBooking?.id === booking.id;
                      const catsNamesStr = booking.catIds
                        .map(id => cats.find(c => c.id === id)?.name || id)
                        .join(", ");

                      return (
                        <button
                          key={booking.id}
                          onClick={() => {
                            setSelectedBooking(booking);
                            fetchSitterLog(booking.id);
                          }}
                          className={`text-left p-3.5 rounded-xl border transition-all text-xs space-y-1.5 ${
                            isSelected 
                              ? 'bg-pink-50/40 border-pink-400 ring-1 ring-pink-400' 
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex justify-between font-bold">
                            <span>SITTING: {catsNamesStr}</span>
                            <span className="text-[10px] text-pink-600 uppercase">{booking.status}</span>
                          </div>
                          <p className="text-slate-500 font-medium">Date: {booking.dates} at {booking.startTime}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedBooking ? (
                  <>
                    {/* Check In / Out Stage */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <h3 className="text-sm font-bold font-display text-slate-900 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-pink-500" /> Sitter Presence & Location Verification
                        </h3>
                        <span className="text-xs bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-600">GPS RESTRICTION ACTIVE</span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                        <div>
                          <p className="text-xs font-semibold text-slate-700">Check-in Status</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {selectedBooking.status === 'assigned' && 'Arrival verified via GPS. Pending check-in.'}
                            {selectedBooking.status === 'checked_in' && `Sitter checked-in securely at ${sitterLog?.checkInTime || '13:02'}. Activities active.`}
                            {selectedBooking.status === 'completed' && `Session concluded at ${sitterLog?.checkOutTime || '14:02'}. Report fully finalized.`}
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          {selectedBooking.status === 'assigned' && (
                            <button
                              id="btn_sitter_checkin"
                              onClick={handleCheckIn}
                              className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition"
                            >
                              Verify GPS & Check In
                            </button>
                          )}

                          {selectedBooking.status === 'checked_in' && (
                            <button
                              id="btn_sitter_checkout"
                              onClick={handleCheckOut}
                              className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition"
                            >
                              Conclude & Check Out
                            </button>
                          )}

                          {selectedBooking.status === 'completed' && (
                            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                              <Check className="w-4 h-4" /> Check-out Finalized
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Activity Log Form (Visible only when checked in) */}
                    {selectedBooking.status === 'checked_in' && (
                      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                        <h3 className="text-sm font-bold font-display text-slate-900 flex items-center gap-1.5">
                          <ClipboardList className="w-4 h-4 text-pink-500" /> Log In-Home Compliance Activity
                        </h3>
                        
                        <form onSubmit={handleAddActivity} className="space-y-4 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-slate-700 font-bold mb-1.5">Compliance Type</label>
                              <select
                                value={activityType}
                                onChange={(e) => setActivityType(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-pink-500 focus:border-pink-500 bg-white"
                              >
                                <option value="Feeding">🥣 Feeding Delivered</option>
                                <option value="Water Refill">💧 Water Fountain Refilled</option>
                                <option value="Playtime">🎾 Energetic Playtime session</option>
                                <option value="Litter Cleared">🧹 Litter Box Scooped</option>
                                <option value="Medication">💊 Medication Administered</option>
                                <option value="Other">📝 Other Observation</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-slate-700 font-bold mb-1.5">Verification Photo URL (Optional preset)</label>
                              <select
                                value={activityPhoto}
                                onChange={(e) => setActivityPhoto(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-pink-500 focus:border-pink-500 bg-white"
                              >
                                <option value="">No photo attached</option>
                                <option value="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400">Luna eating Royal Canin</option>
                                <option value="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=400">Milo sitting calmly after eye-drops</option>
                                <option value="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400">Litter clean & sanitized</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-slate-700 font-bold mb-1.5">Observation Notes</label>
                            <textarea
                              rows={2}
                              value={activityNote}
                              onChange={(e) => setActivityNote(e.target.value)}
                              placeholder="e.g. Luna finished 100% of wet food. Milo drank water. Stool looks healthy."
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
                              required
                            ></textarea>
                          </div>

                          <button
                            type="submit"
                            className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 px-4 rounded-xl transition shadow-sm"
                          >
                            Add Log to Compliance Session
                          </button>
                        </form>
                      </div>
                    )}

                    {/* Sitter General Session Notes */}
                    {selectedBooking.status === 'checked_in' && (
                      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                        <h3 className="text-sm font-bold font-display text-slate-900">General Visit Summary Notes</h3>
                        <p className="text-xs text-slate-500">Provide an overall mood and physical summary. This will guide the final AI compilation model.</p>
                        
                        <textarea
                          rows={3}
                          value={sitterGeneralNotes}
                          onChange={(e) => setSitterGeneralNotes(e.target.value)}
                          placeholder="e.g. Both cats behaved exceptionally. Luna was very interactive with the feather toy. Milo hid initially but came out for a salmon treat. Cleaned up, locked the back door."
                          className="w-full border border-slate-300 rounded-lg text-xs px-3 py-2 focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
                        ></textarea>

                        <button
                          onClick={handleSaveSitterNotes}
                          className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold py-2 px-4 rounded-lg transition"
                        >
                          Save General Session Summary
                        </button>
                      </div>
                    )}

                    {/* Compile / Trigger AI Report */}
                    {selectedBooking.status === 'completed' && !selectedBooking.reportText && (
                      <div className="bg-gradient-to-r from-pink-50 to-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl p-6 text-center space-y-4">
                        <Sparkles className="w-8 h-8 text-indigo-600 mx-auto animate-bounce" />
                        <h3 className="font-bold font-display text-slate-900">Checkout complete! Ready for Pawsure AI Verification</h3>
                        <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                          Marcus has completed all in-home care protocols. The raw activity timeline and health logs can now be audited by the AI Quality Control Agent to construct the daily care report.
                        </p>
                        
                        <button
                          onClick={handleCompileAIReport}
                          disabled={isGeneratingReport}
                          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-2.5 px-6 rounded-xl shadow-lg transition"
                        >
                          {isGeneratingReport ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Compiling AI Report (Gemini-3.5)...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" /> Run Gemini 3.5 Flash QA Audit
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Sitter Log Timeline Visual */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <h3 className="text-sm font-bold font-display text-slate-900">Current Visit Activity Timeline</h3>
                      
                      <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 space-y-4 text-xs">
                        {sitterLog && sitterLog.activities.map((act, index) => (
                          <div key={index} className="relative">
                            <span className="absolute -left-[27px] top-0.5 bg-indigo-100 text-indigo-700 p-0.5 rounded-full border-2 border-white">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                            <div className="flex justify-between font-bold text-slate-800">
                              <span>{act.type}</span>
                              <span className="text-slate-400 text-[10px] font-mono">{act.time}</span>
                            </div>
                            <p className="text-slate-600 mt-1">{act.note}</p>
                            
                            {act.photoUrl && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-slate-100 max-w-[200px]">
                                <img src={act.photoUrl} alt="verification" className="w-full h-auto object-cover" />
                              </div>
                            )}
                          </div>
                        ))}

                        {(!sitterLog || sitterLog.activities.length === 0) && (
                          <p className="text-slate-400 italic">No timeline logs created yet. Sitter must GPS Check-In first.</p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-16 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                    Please select an active sitting booking from above.
                  </div>
                )}

              </div>

              {/* Sitter Chat Side Panel */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-pink-500" /> Parent Chat Simulator
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Test parent-sitter real-time coordination flow here.</p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 max-h-72 overflow-y-auto space-y-3 text-xs">
                    {chatMessages.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic text-center py-4">No communication logs yet.</p>
                    ) : (
                      chatMessages.map(msg => (
                        <div key={msg.id} className={`flex flex-col ${msg.sender === 'sitter' ? 'items-end' : 'items-start'}`}>
                          <div className={`p-2.5 rounded-lg max-w-[85%] ${
                            msg.sender === 'sitter' 
                              ? 'bg-pink-600 text-white rounded-br-none' 
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                          }`}>
                            <p>{msg.text}</p>
                          </div>
                          <span className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-wide font-medium">
                            {msg.sender === 'sitter' ? 'You (Sitter)' : 'Parent'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={(e) => handleSendChatMessage(e, 'sitter')} className="flex gap-2">
                    <input
                      type="text"
                      value={newMessageText}
                      onChange={(e) => setNewMessageText(e.target.value)}
                      placeholder="Send message as sitter..."
                      className="flex-grow border border-slate-300 rounded-lg text-xs px-3 py-2 focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
                    />
                    <button
                      type="submit"
                      className="bg-pink-600 hover:bg-pink-700 text-white p-2 rounded-lg transition shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ================================== TAB 3: BOARDROOM STRATEGY ================================== */}
        {activeTab === 'boardroom' && (
          <div className="animate-fade-in">
            <ExecutiveDashboard />
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-bold text-slate-700">Pawsure AI © 2026 — Secure Sandbox Prototype</p>
          <p className="leading-relaxed max-w-md mx-auto">
            This platform acts as a showcase for a serverless, real-time QA audit agent using server-side Gemini 3.5 Flash modeling. No actual pet health diagnoses are made.
          </p>
        </div>
      </footer>


      {/* ================================== MODALS ================================== */}

      {/* 1. Add Cat Modal */}
      {showAddCatModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-slate-950 flex items-center gap-1.5">
                <span>🐈</span> Create Secure Cat Profile
              </h3>
              <button 
                onClick={() => setShowAddCatModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCat} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Cat Name</label>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Luna"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Breed</label>
                  <input
                    type="text"
                    value={newCatBreed}
                    onChange={(e) => setNewCatBreed(e.target.value)}
                    placeholder="e.g. Ragdoll"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Age (Years)</label>
                  <input
                    type="number"
                    value={newCatAge}
                    onChange={(e) => setNewCatAge(Number(e.target.value))}
                    min={0}
                    max={30}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    value={newCatEmergency}
                    onChange={(e) => setNewCatEmergency(e.target.value)}
                    placeholder="e.g. Aunt Sarah (+1 555-0192)"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Select Profile Photo</label>
                <div className="flex gap-3 mt-1.5">
                  {catPhotoPresets.map((url, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setNewCatPhoto(url)}
                      className={`relative w-12 h-12 rounded-lg overflow-hidden border-2 transition ${
                        newCatPhoto === url ? 'border-indigo-600 scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Food & Feeding Schedule Instructions</label>
                <textarea
                  rows={2}
                  value={newCatFood}
                  onChange={(e) => setNewCatFood(e.target.value)}
                  placeholder="Feed 1/2 can of Royal Canin Wet Food at 2:00 PM."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Litter Box Habits</label>
                <textarea
                  rows={1}
                  value={newCatLitter}
                  onChange={(e) => setNewCatLitter(e.target.value)}
                  placeholder="Scoop the litter box once daily. She prefers pine litter."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Medical Needs</label>
                  <input
                    type="text"
                    value={newCatMedical}
                    onChange={(e) => setNewCatMedical(e.target.value)}
                    placeholder="e.g. Eye drops once daily"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Veterinary Clinic Info</label>
                  <input
                    type="text"
                    value={newCatVet}
                    onChange={(e) => setNewCatVet(e.target.value)}
                    placeholder="e.g. Green Valley Animal Hospital"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Personality & Quirks</label>
                <input
                  type="text"
                  value={newCatPersonality}
                  onChange={(e) => setNewCatPersonality(e.target.value)}
                  placeholder="e.g. Loves feather wand; hides initially."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md"
                >
                  Create Secure Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Schedule Booking Modal */}
      {showNewBookingModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-slate-950 flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-indigo-600" /> Book Premium Sitting Visit
              </h3>
              <button 
                onClick={() => setShowNewBookingModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Select Cats under Care</label>
                <div className="space-y-1.5">
                  {cats.map(cat => {
                    const isSelected = bookingCats.includes(cat.id);
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => {
                          if (isSelected) {
                            setBookingCats(prev => prev.filter(id => id !== cat.id));
                          } else {
                            setBookingCats(prev => [...prev, cat.id]);
                          }
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition ${
                          isSelected ? 'bg-indigo-50 border-indigo-500 font-bold text-indigo-900' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <img src={cat.photoUrl} alt={cat.name} className="w-6 h-6 rounded-full object-cover" />
                          <span>{cat.name} ({cat.breed})</span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Target Date</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Start Time</label>
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Duration (Hours)</label>
                <select
                  value={bookingDuration}
                  onChange={(e) => setBookingDuration(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 bg-white"
                >
                  <option value={1}>1 Hour (Standard Care Session)</option>
                  <option value={2}>2 Hours (Extended Play/Medication Session)</option>
                  <option value={3}>3 Hours (Half Day Deep Care)</option>
                </select>
              </div>

              <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-700 block">TOTAL ESTIMATED PRICE</span>
                  <span className="text-slate-500 text-[10px]">Premium fee guaranteed</span>
                </div>
                <span className="font-display font-black text-lg text-indigo-900">
                  ${(bookingCats.length * 35.00 * bookingDuration).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewBookingModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md"
                >
                  Request Sitting Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
