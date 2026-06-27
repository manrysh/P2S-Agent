import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Briefcase, 
  LayoutTemplate, 
  Code2, 
  Megaphone, 
  Scale, 
  Rocket, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Printer
} from 'lucide-react';
import { generateStartupPlan } from './services/orchestratorService.ts';
import { AgentRole, StartupPlan, AgentStatus } from './types.ts';
import { MarkdownRenderer } from './components/MarkdownRenderer.tsx';

const AGENTS: { role: AgentRole; name: string; icon: React.ElementType; description: string; color: string }[] = [
  { role: 'CEO', name: 'CEO Agent', icon: Briefcase, description: 'Vision, Name & Business Model', color: 'text-blue-600 bg-blue-100' },
  { role: 'PM', name: 'PM/UX Agent', icon: LayoutTemplate, description: 'MVP Core Features', color: 'text-purple-600 bg-purple-100' },
  { role: 'CTO', name: 'CTO Agent', icon: Code2, description: 'Tech Stack & Architecture', color: 'text-emerald-600 bg-emerald-100' },
  { role: 'CMO', name: 'CMO Agent', icon: Megaphone, description: 'GTM Strategy & Slogan', color: 'text-orange-600 bg-orange-100' },
  { role: 'LEGAL', name: 'Legal Agent', icon: Scale, description: 'Risks & Compliance', color: 'text-slate-600 bg-slate-200' },
];

export default function App() {
  const [painPoint, setPainPoint] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<StartupPlan>({});
  
  // Track status of each agent
  const [agentStatuses, setAgentStatuses] = useState<Record<AgentRole, AgentStatus['status']>>({
    CEO: 'idle', PM: 'idle', CTO: 'idle', CMO: 'idle', LEGAL: 'idle'
  });

  const resultsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new content arrives
  useEffect(() => {
    if (isGenerating && resultsEndRef.current) {
      resultsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [plan, isGenerating]);

  const handleGenerate = useCallback(async () => {
    if (!painPoint.trim()) {
      setError("Please enter a market pain point.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setPlan({});
    setAgentStatuses({ CEO: 'idle', PM: 'idle', CTO: 'idle', CMO: 'idle', LEGAL: 'idle' });

    try {
      await generateStartupPlan(painPoint, (role, status, data) => {
        setAgentStatuses(prev => ({ ...prev, [role]: status }));
        if (data) {
          setPlan(prev => ({ ...prev, [role.toLowerCase()]: data }));
        }
      });
    } catch (err: any) {
      setError(err.message || "An error occurred during generation.");
      // Mark currently thinking agent as error
      setAgentStatuses(prev => {
        const newStatuses = { ...prev };
        for (const key in newStatuses) {
          if (newStatuses[key as AgentRole] === 'thinking') {
            newStatuses[key as AgentRole] = 'error';
          }
        }
        return newStatuses;
      });
    } finally {
      setIsGenerating(false);
    }
  }, [painPoint]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Startup Creator AI</h1>
          </div>
          {Object.keys(plan).length > 0 && !isGenerating && (
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Export Plan
            </button>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Input & Workflow Status */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6 print:hidden">
          
          {/* Input Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Identify the Problem</h2>
            <p className="text-sm text-slate-500 mb-4">
              Describe a market pain point, and our AI executive team will build a complete startup plan around it.
            </p>
            <textarea
              value={painPoint}
              onChange={(e) => setPainPoint(e.target.value)}
              placeholder="e.g., Freelancers struggle to manage multiple client communications and invoices in one place, leading to lost revenue and burnout."
              className="w-full h-32 p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none text-slate-700 placeholder-slate-400 mb-4"
              disabled={isGenerating}
            />
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-start gap-2 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !painPoint.trim()}
              className={`w-full py-3 px-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all
                ${isGenerating || !painPoint.trim() 
                  ? 'bg-indigo-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg active:scale-[0.98]'}`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Orchestrating Agents...
                </>
              ) : (
                <>
                  <Rocket className="w-5 h-5" />
                  Generate Startup Plan
                </>
              )}
            </button>
          </div>

          {/* Workflow Status Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">Executive Workflow</h2>
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {AGENTS.map((agent, index) => {
                const status = agentStatuses[agent.role];
                const Icon = agent.icon;
                
                let statusIcon = null;
                let containerClass = "opacity-50 grayscale";
                
                if (status === 'thinking') {
                  statusIcon = <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />;
                  containerClass = "opacity-100 ring-2 ring-indigo-100 bg-indigo-50/50 rounded-xl p-2 -mx-2 transition-all duration-300";
                } else if (status === 'done') {
                  statusIcon = <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
                  containerClass = "opacity-100";
                } else if (status === 'error') {
                  statusIcon = <AlertCircle className="w-4 h-4 text-red-500" />;
                  containerClass = "opacity-100";
                }

                return (
                  <div key={agent.role} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active ${containerClass}`}>
                    <div className="flex items-center gap-4 w-full">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 border-white shadow shrink-0 z-10 ${status === 'done' ? agent.color : 'bg-slate-100 text-slate-400'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-grow">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-slate-900">{agent.name}</h3>
                          {statusIcon}
                        </div>
                        <p className="text-xs text-slate-500">{agent.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Generated Plan */}
        <div className="w-full lg:w-2/3 flex flex-col gap-6">
          {Object.keys(plan).length === 0 && !isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 print:hidden">
              <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <Briefcase className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">Awaiting Instructions</h3>
              <p className="text-slate-500 max-w-sm">
                Enter a market pain point on the left to deploy the AI executive team and generate your business plan.
              </p>
            </div>
          ) : (
            <div className="space-y-6 pb-12 print:space-y-8 print:pb-0">
              {/* Render each section as it becomes available */}
              {AGENTS.map((agent) => {
                const content = plan[agent.role.toLowerCase() as keyof StartupPlan];
                if (!content) return null;

                const Icon = agent.icon;

                return (
                  <div key={agent.role} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-none print:break-inside-avoid">
                    <div className={`px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50 print:bg-transparent print:px-0 print:border-b-2 print:border-slate-800`}>
                      <div className={`p-2 rounded-lg ${agent.color} print:p-0 print:bg-transparent print:text-slate-800`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">{agent.name} Output</h2>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{agent.description}</p>
                      </div>
                    </div>
                    <div className="p-6 print:px-0">
                      <MarkdownRenderer content={content} />
                    </div>
                  </div>
                );
              })}
              <div ref={resultsEndRef} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}