/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  ShieldCheck, 
  Compass, 
  Layers, 
  TrendingUp, 
  FileCheck, 
  CheckCircle2, 
  CheckCircle,
  Database,
  Cpu,
  Smartphone,
  Server,
  Cloud,
  ChevronRight,
  Info
} from 'lucide-react';

export default function ExecutiveDashboard() {
  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    "Legal Entity Selection": true,
    "Name Search & Reservation": true,
    "State of Incorporation (Delaware)": false,
    "Appoint Registered Agent": false,
    "Filing Articles of Incorporation": false,
    "Obtain EIN from IRS": false,
    "Draft Corporate Bylaws": false,
    "Founder/Shareholder Agreements": false,
    "Open Business Bank Accounts": false,
    "Trademarks & IP protection": false,
    "Drafting independent contractor templates": false,
    "Commercial & cyber liability insurance": false
  });

  const toggleChecklist = (key: string) => {
    setChecklist(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = Object.values(checklist).filter(Boolean).length;
  const totalCount = Object.keys(checklist).length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  return (
    <div id="executive_dashboard" className="space-y-10 py-4">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl border border-indigo-900/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        <div className="relative z-10 max-w-3xl">
          <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-semibold uppercase tracking-wider">
            BOARDROOM & STRATEGY PORTAL
          </span>
          <h1 className="text-4xl font-display font-bold mt-4 tracking-tight">
            Pawsure AI
          </h1>
          <p className="text-xl text-indigo-200 mt-2 font-light italic">
            "Peace of Mind, Powered by AI."
          </p>
          <p className="mt-6 text-slate-300 leading-relaxed font-sans text-base">
            Luna and Milo's well-being should never be a black box. Pawsure AI is the world's first intelligent, full-process quality control agent for at-home cat care. By pairing professional, vetted pet sitters with real-time AI compliance verification and state-of-the-art reports, we bring absolute transparent safety to the pet services sector.
          </p>
          
          <div className="mt-8 flex flex-wrap gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-lg border border-slate-700/50">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>MODEL: gemini-3.5-flash (LIVE)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-lg border border-slate-700/50">
              <span>REVENUE STREAMS: HYBRID SUBSCRIPTION / PAY-PER-SERVICE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Strategy Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CEO Vision & PM MVP */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Mission and Value Prop */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-display font-bold text-slate-900">
                Core Mission & Value Proposition
              </h2>
            </div>
            <p className="text-slate-600 leading-relaxed italic mb-4 border-l-4 border-indigo-500 pl-4">
              "Our mission is to empower pet parents with absolute peace of mind, transforming the uncertainty of at-home pet care into an experience of unwavering trust and transparent quality. Through our intelligent AI-driven platform, we ensure every furry family member receives exceptional care and safety, even when their human is away."
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h4 className="font-semibold text-slate-800 text-sm">Per-Visit On-Demand Premium</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Transparent, premium visit rates justified by multi-modal GPS/photo check-ins and AI emotional and physical evaluations. Removes the "sitter black box" anxiety entirely.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h4 className="font-semibold text-slate-800 text-sm">Tiered Peace-of-Mind Packages</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Monthly recurring subscriptions for frequent travelers offering guaranteed peak slots, discounted services, long-term health trends, and smart device integrations.
                </p>
              </div>
            </div>
          </div>

          {/* CTO Tech Architecture Diagram */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900">CTO Architecture & Deployment</h2>
                  <p className="text-xs text-slate-500">Fully serverless cloud infrastructure on Google Cloud Platform</p>
                </div>
              </div>
            </div>

            {/* Architecture Visual Diagram */}
            <div className="p-4 bg-slate-900 rounded-xl text-slate-300 font-mono text-xs space-y-6">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-slate-800 rounded border border-indigo-500/40 text-indigo-300">
                  <Smartphone className="w-4 h-4 mx-auto mb-1 text-indigo-400" />
                  Parent App<br/>(React Native)
                </div>
                <div className="p-2 bg-slate-800 rounded border border-pink-500/40 text-pink-300">
                  <Smartphone className="w-4 h-4 mx-auto mb-1 text-pink-400" />
                  Sitter App<br/>(React Native)
                </div>
                <div className="p-2 bg-slate-800 rounded border border-teal-500/40 text-teal-300">
                  <Building2 className="w-4 h-4 mx-auto mb-1 text-teal-400" />
                  Admin Portal<br/>(React.js)
                </div>
              </div>

              <div className="flex justify-center items-center py-1">
                <div className="h-6 w-0.5 bg-slate-700 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 w-1.5 h-1.5 rounded-full animate-ping"></div>
                </div>
              </div>

              <div className="p-3 bg-slate-800 rounded border border-indigo-500 text-center relative">
                <div className="absolute -top-3 left-4 bg-indigo-600 text-[10px] px-2 py-0.5 rounded text-white uppercase tracking-wider font-sans font-bold">API Gateway / ALB</div>
                <span className="text-white font-bold">HTTPS Traffic & Auth verification</span>
              </div>

              <div className="flex justify-center items-center py-1">
                <div className="h-6 w-0.5 bg-slate-700"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-800/80 rounded border border-slate-700 relative">
                  <div className="absolute -top-3 left-4 bg-slate-700 text-[10px] px-2 py-0.5 rounded text-white uppercase tracking-wider font-sans">Core Logic API</div>
                  <div className="space-y-1 mt-2 text-slate-400">
                    <div className="flex items-center gap-1.5"><Server className="w-3.5 h-3.5 text-indigo-400" /> <span>Cloud Run: Node.js/NestJS</span></div>
                    <div className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-sky-400" /> <span>Cloud SQL: PostgreSQL (ACID)</span></div>
                    <div className="flex items-center gap-1.5"><Cloud className="w-3.5 h-3.5 text-amber-400" /> <span>Firestore: Real-time Messages</span></div>
                  </div>
                </div>

                <div className="p-3 bg-slate-800/80 rounded border border-indigo-600/50 relative">
                  <div className="absolute -top-3 left-4 bg-indigo-600 text-[10px] px-2 py-0.5 rounded text-white uppercase tracking-wider font-sans font-bold">AI Agent Engine</div>
                  <div className="space-y-1 mt-2 text-indigo-300">
                    <div className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-pink-400" /> <span>Cloud Run: Python/FastAPI</span></div>
                    <div className="flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-teal-400" /> <span>Gemini-3.5-flash Analysis</span></div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> <span>Pub/Sub Event Integration</span></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-[11px] text-slate-400">
                <span className="text-yellow-400 font-bold">CTO Note:</span> The applet you are exploring simulates this architecture seamlessly using a robust Express server in <code className="bg-slate-900 px-1 rounded text-pink-300">server.ts</code> and connects to Gemini server-side to demonstrate live AI quality control audits.
              </div>
            </div>
          </div>

          {/* CMO Go-To-Market Plan */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-display font-bold text-slate-900">
                Cold-Start Go-To-Market Strategy
              </h2>
            </div>
            
            <div className="space-y-4 font-sans">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm font-mono mt-1">01</div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Phase 1: Credibility & "Founding Paw-rents" Program</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Collaborate with local cat-cafes, veterinary networks, and premium boutique retailers to offer complimentary initial audits in exchange for highly structured video reviews, which validates the Pawsure AI care standards.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm font-mono mt-1">02</div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Phase 2: Hyper-Local Neighborhood Activation</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Launch highly targeted social campaigns with direct A/B testing: one focusing on the "sitter black box" anxiety (emotional relief), and another demonstrating the automated Pawsure AI reports (technical assurance).
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm font-mono mt-1">03</div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Phase 3: Scale & Multi-City Replication</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Expand our network by introducing referral discounts ("Give $20, Get $20") and partner with regional veterinary practices who can read the AI-compiled health patterns.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legal Risks & Incorporation Checklist Sidebar */}
        <div className="space-y-8">
          
          {/* Incorporation Checklist */}
          <div className="bg-slate-900 text-white rounded-xl p-6 border border-indigo-950 shadow-md">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-4">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-display font-bold">
                Incorporation Checklist
              </h2>
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-mono">
                <span>COMPLETION STATUS</span>
                <span>{percentage}% ({completedCount}/{totalCount})</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
              </div>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {Object.entries(checklist).map(([task, checked]) => (
                <button
                  key={task}
                  onClick={() => toggleChecklist(task)}
                  className="w-full flex items-start gap-3 p-2.5 rounded-lg text-left bg-slate-850 hover:bg-slate-800 transition border border-slate-800/60"
                >
                  {checked ? (
                    <CheckCircle className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-600 flex-shrink-0 mt-0.5 hover:border-indigo-400"></div>
                  )}
                  <span className={`text-xs font-sans ${checked ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                    {task}
                  </span>
                </button>
              ))}
            </div>
            
            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed italic text-center">
              Click checkboxes to simulate legal steps.
            </p>
          </div>

          {/* Legal Compliance and Risks */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-display font-bold text-slate-900">
                Core Legal & Regulatory Risks
              </h2>
            </div>
            
            <div className="space-y-4 text-xs font-sans text-slate-600 leading-relaxed">
              <div>
                <h4 className="font-semibold text-rose-700 flex items-center gap-1.5 mb-1">
                  <span>●</span> 1. Animal Welfare & Sitter Liability
                </h4>
                <p>
                  Because we promise absolute peace of mind, high standards of care are legally binding. Sitter negligence, lost cats, or injuries expose us to major liability. Any failure in our AI-driven checklists could make us co-responsible.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-rose-700 flex items-center gap-1.5 mb-1">
                  <span>●</span> 2. Data Privacy & Real-time Feeds
                </h4>
                <p>
                  Gathering video, images, or house-key details triggers stringent privacy acts (GDPR/CCPA). Strict visual auditing must anonymize irrelevant home details to respect privacy and secure media storage.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-rose-700 flex items-center gap-1.5 mb-1">
                  <span>●</span> 3. Worker Misclassification
                </h4>
                <p>
                  Standardizing "sitters" with extensive checklist controls might blur the line between Independent Contractor and Employee. We must carefully balance high-quality control criteria with contractor freedom.
                </p>
              </div>

              <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100/50 text-[11px] text-rose-800">
                <span className="font-bold">Medical Diagnostics Guard:</span> To prevent practicing veterinary medicine without a license, all AI-generated health summaries are explicitly disclaimed as "wellness logs", not official diagnoses.
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
