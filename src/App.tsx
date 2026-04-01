import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Calculator, 
  AlertTriangle, 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  Send,
  Loader2,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  FileText,
  Users,
  Settings,
  Shield,
  Briefcase,
  Download,
  Search,
  Filter,
  MoreVertical,
  CalendarDays,
  Video,
  Globe,
  Target,
  Activity,
  Award,
  Zap,
  Sparkles,
  Camera,
  ArrowRight,
  Bot,
  Eye,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';
import { getProjectAdvice } from './services/geminiService';
import { ChatMessage, ProjectData, Risk, UserRole, Document, Meeting, SystemUser, StatusUpdate } from './types';
import Markdown from 'react-markdown';

// --- Mock Data ---
const MOCK_PROJECT: ProjectData = {
  id: '1',
  name: "Skyline Residences Phase II",
  clientName: "Skyline Group",
  budget: 12500000,
  spent: 8450000,
  status: 'In Progress',
  health: 'On Track',
  category: 'Residential',
  timeline: {
    start: "2025-01-15",
    end: "2026-12-20",
    progress: 68
  },
  risks: [
    { id: '1', category: 'Financial', impact: 'High', probability: 'Medium', description: 'Material cost inflation (Steel/Concrete)', severity: 'High', mitigation: 'Hedging and bulk pre-ordering.' },
    { id: '2', category: 'Technical', impact: 'Medium', probability: 'Low', description: 'Soil stability issues on North sector', severity: 'Medium', mitigation: 'Additional geotechnical surveys and reinforcement.' },
    { id: '3', category: 'Operational', impact: 'High', probability: 'Low', description: 'Labor shortage in specialized welding', severity: 'High', mitigation: 'Subcontracting and training programs.' },
    { id: '4', category: 'Legal', impact: 'Low', probability: 'Medium', description: 'Permit delay for utility connections', severity: 'Low', mitigation: 'Early engagement with local authorities.' }
  ]
};

const COST_DATA = [
  { month: 'Jan', budget: 400000, actual: 380000 },
  { month: 'Feb', budget: 450000, actual: 480000 },
  { month: 'Mar', budget: 500000, actual: 510000 },
  { month: 'Apr', budget: 600000, actual: 590000 },
  { month: 'May', budget: 700000, actual: 720000 },
  { month: 'Jun', budget: 800000, actual: 850000 },
];

const RISK_DISTRIBUTION = [
  { name: 'Financial', value: 40, color: '#f97316' },
  { name: 'Operational', value: 25, color: '#3b82f6' },
  { name: 'Legal', value: 15, color: '#ef4444' },
  { name: 'Technical', value: 20, color: '#10b981' },
];

const MOCK_PROJECTS: ProjectData[] = [
  { 
    id: '1', 
    name: 'Skyline Residences Phase II', 
    clientName: 'Skyline Group', 
    budget: 12500000, 
    spent: 8450000, 
    status: 'In Progress', 
    health: 'On Track', 
    category: 'Residential', 
    timeline: { 
      start: '2025-01-15', 
      end: '2026-12-20', 
      progress: 68,
      milestones: [
        { id: 'm1', title: 'Foundation', date: '2025-05-10', completed: true },
        { id: 'm2', title: 'Structural Framing', date: '2025-11-15', completed: true },
        { id: 'm3', title: 'Enclosure', date: '2026-04-20', completed: false },
        { id: 'm4', title: 'Interior Fit-out', date: '2026-09-10', completed: false },
      ]
    }, 
    risks: [
      { 
        id: 'r1', 
        category: 'Operational', 
        impact: 'Medium', 
        probability: 'Low', 
        description: 'Supply chain delays for specialized glass', 
        severity: 'Medium', 
        mitigation: 'Diversify suppliers and pre-order materials.',
        mitigationSteps: [
          { id: 'ms1', description: 'Contact alternative suppliers in Europe', owner: 'Archana K.', dueDate: '2025-04-15', status: 'Completed' },
          { id: 'ms2', description: 'Finalize pre-order contract with primary vendor', owner: 'John Smith', dueDate: '2025-05-01', status: 'In Progress' }
        ]
      }
    ],
    statusUpdates: [
      { id: 'su1', content: 'Foundation work completed for Block A. Starting structural framing next week.', date: '2025-03-28', author: 'Archana K.' },
      { id: 'su2', content: 'Material delivery confirmed for specialized glass. On schedule.', date: '2025-03-20', author: 'John Smith' }
    ]
  },
  { 
    id: '2', 
    name: 'Westside Commercial Hub', 
    clientName: 'Westside Dev', 
    budget: 45000000, 
    spent: 12000000, 
    status: 'In Progress', 
    health: 'At Risk', 
    category: 'Commercial', 
    timeline: { 
      start: '2024-11-01', 
      end: '2027-05-15', 
      progress: 25,
      milestones: [
        { id: 'm5', title: 'Site Prep', date: '2024-12-15', completed: true },
        { id: 'm6', title: 'Excavation', date: '2025-06-20', completed: false },
        { id: 'm7', title: 'Foundation', date: '2025-12-10', completed: false },
      ]
    }, 
    risks: [
      { id: 'r2', category: 'Financial', impact: 'High', probability: 'Medium', description: 'Labor cost inflation exceeding Q2 estimates', severity: 'High', mitigation: 'Renegotiate contracts and optimize resource allocation.' }
    ],
    statusUpdates: [
      { id: 'su3', content: 'Excavation phase delayed due to unexpected soil conditions. Geotechnical team reviewing.', date: '2025-03-25', author: 'Berkay Baykal' }
    ]
  },
  { 
    id: '3', 
    name: 'Green Valley Logistics', 
    clientName: 'GV Corp', 
    budget: 8200000, 
    spent: 7900000, 
    status: 'Completed', 
    health: 'On Track', 
    category: 'Industrial', 
    timeline: { 
      start: '2023-06-10', 
      end: '2025-02-28', 
      progress: 100,
      milestones: [
        { id: 'm8', title: 'Handover', date: '2025-02-25', completed: true }
      ]
    }, 
    risks: [], 
    statusUpdates: [] 
  },
  { 
    id: '4', 
    name: 'Metro Bridge Retrofit', 
    clientName: 'City Council', 
    budget: 15000000, 
    spent: 2000000, 
    status: 'Planning', 
    health: 'On Track', 
    category: 'Infrastructure', 
    timeline: { 
      start: '2026-03-01', 
      end: '2028-09-30', 
      progress: 5,
      milestones: [
        { id: 'm9', title: 'Planning Approval', date: '2026-05-15', completed: false }
      ]
    }, 
    risks: [
      { id: 'r3', category: 'Technical', impact: 'High', probability: 'High', description: 'Structural integrity issues in pier 4', severity: 'Critical', mitigation: 'Immediate reinforcement and structural audit.' }
    ], 
    statusUpdates: [] 
  },
];

const MOCK_DOCUMENTS: Document[] = [
  { id: 'd1', name: 'Architectural_Blueprints_V4.pdf', type: 'Blueprint', date: '2025-03-15', size: '42.5 MB' },
  { id: 'd2', name: 'Structural_Analysis_Report.pdf', type: 'Report', date: '2025-03-10', size: '12.8 MB' },
  { id: 'd3', name: 'Contract_Agreement_Signed.pdf', type: 'Contract', date: '2025-01-20', size: '2.4 MB' },
  { id: 'd4', name: 'Site_Inspection_Photos.zip', type: 'Report', date: '2025-03-28', size: '156 MB' },
];

const MOCK_MEETINGS: Meeting[] = [
  { id: 'm1', title: 'Monthly Progress Review', date: '2025-04-05', time: '10:00 AM', consultant: 'Sarah Jenkins', status: 'Scheduled' },
  { id: 'm2', title: 'Risk Mitigation Strategy', date: '2025-04-12', time: '02:30 PM', consultant: 'Michael Chen', status: 'Scheduled' },
  { id: 'm3', title: 'Budget Realignment', date: '2025-03-25', time: '11:00 AM', consultant: 'Sarah Jenkins', status: 'Completed' },
];

const MOCK_USERS: SystemUser[] = [
  { id: 'u1', name: 'Archana K.', email: 'archana@accurise.com', role: 'employee', lastActive: '2 mins ago' },
  { id: 'u2', name: 'John Smith', email: 'john@client.com', role: 'customer', lastActive: '1 hour ago' },
  { id: 'u3', name: 'Admin User', email: 'admin@accurise.com', role: 'admin', lastActive: 'Now' },
  { id: 'u4', name: 'Berkay Baykal', email: 'berkay@accurise.com', role: 'executive', lastActive: 'Now' },
];

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
      active 
        ? "bg-orange-500 text-white shadow-lg shadow-orange-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon size={20} strokeWidth={active ? 2.5 : 2} />
    <span className="font-medium text-sm">{label}</span>
    {active && (
      <motion.div 
        layoutId="active-pill"
        className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
      />
    )}
  </button>
);

const StatCard = ({ title, value, change, icon: Icon, trend }: { title: string, value: string, change: string, icon: any, trend: 'up' | 'down' }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2.5 bg-slate-50 rounded-lg text-slate-600">
        <Icon size={20} />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
        trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {change}
      </div>
    </div>
    <div className="space-y-1">
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
    </div>
  </div>
);

const PortfolioView = ({ 
  projects, 
  onNewProject, 
  selectedProjectId,
  onProjectClick
}: { 
  projects: ProjectData[], 
  onNewProject: () => void, 
  selectedProjectId: string | null,
  onProjectClick: (project: ProjectData) => void
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-8"
  >
    <div className="flex justify-between items-end">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Client Portfolio</h2>
        <p className="text-slate-500">Manage and monitor all active client projects.</p>
      </div>
      <div className="flex gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search projects..." 
            className="bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none w-64"
          />
        </div>
        <button 
          onClick={onNewProject}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
        >
          <Plus size={18} />
          <span>New Project</span>
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Active Projects" value={projects.length.toString()} change="+4" icon={Briefcase} trend="up" />
      <StatCard title="Total Portfolio Value" value={`$${(projects.reduce((acc, p) => acc + p.budget, 0) / 1000000).toFixed(0)}M`} change="+12%" icon={DollarSign} trend="up" />
      <StatCard title="Avg. Progress" value={`${(projects.reduce((acc, p) => acc + p.timeline.progress, 0) / projects.length).toFixed(0)}%`} change="+2.4%" icon={TrendingUp} trend="up" />
      <StatCard title="Critical Risks" value="8" change="-2" icon={AlertTriangle} trend="down" />
    </div>

    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project Name</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Client</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Health</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Budget</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progress</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {projects.map((project) => (
            <tr 
              key={project.id} 
              id={`project-row-${project.id}`}
              onClick={() => onProjectClick(project)}
              className={cn(
                "hover:bg-slate-50/50 transition-colors cursor-pointer",
                selectedProjectId === project.id && "bg-orange-50 ring-2 ring-orange-500 ring-inset"
              )}
            >
              <td className="px-6 py-5">
                <p className="text-sm font-bold text-slate-900">{project.name}</p>
                <p className="text-[10px] text-slate-400 font-medium">{project.category}</p>
              </td>
              <td className="px-6 py-5">
                <p className="text-xs text-slate-500">{project.clientName}</p>
              </td>
              <td className="px-6 py-5">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    project.health === 'On Track' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" :
                    project.health === 'At Risk' ? "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" : "bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                  )} />
                  <span className="text-xs font-bold text-slate-700">{project.health}</span>
                </div>
              </td>
              <td className="px-6 py-5">
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  project.status === 'Completed' ? "bg-emerald-50 text-emerald-600" :
                  project.status === 'In Progress' ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-600"
                )}>
                  {project.status}
                </span>
              </td>
              <td className="px-6 py-5">
                <p className="text-sm font-bold text-slate-900">${(project.budget / 1000000).toFixed(1)}M</p>
              </td>
              <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: `${project.timeline.progress}%` }} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">{project.timeline.progress}%</span>
                </div>
              </td>
              <td className="px-6 py-5 text-right">
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-900">
                  <ChevronRight size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </motion.div>
);

const ProjectDetailModal = ({ 
  isOpen, 
  onClose, 
  project, 
  onAddUpdate 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  project: ProjectData | null,
  onAddUpdate: (projectId: string, content: string) => void
}) => {
  const [newUpdate, setNewUpdate] = useState('');

  if (!project) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpdate.trim()) return;
    onAddUpdate(project.id, newUpdate);
    setNewUpdate('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={cn(
                    "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                    project.health === 'On Track' ? "bg-emerald-100 text-emerald-700" :
                    project.health === 'At Risk' ? "bg-orange-100 text-orange-700" : "bg-rose-100 text-rose-700"
                  )}>
                    {project.health}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {project.id}</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">{project.name}</h3>
                <p className="text-slate-500 font-medium">{project.clientName} • {project.category}</p>
              </div>
              <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl text-slate-400 transition-all shadow-sm">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                {/* Stats */}
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Project Timeline & Progress</p>
                    <div className="relative pt-8 pb-12 px-4">
                      {/* Main Timeline Line */}
                      <div className="absolute top-[42px] left-4 right-4 h-1 bg-slate-100 rounded-full" />
                      
                      {/* Progress Line */}
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${project.timeline.progress}%` }}
                        className="absolute top-[42px] left-4 h-1 bg-orange-500 rounded-full z-10"
                      />

                      {/* Start & End Labels */}
                      <div className="absolute top-0 left-4 flex flex-col items-start">
                        <span className="text-[8px] font-bold text-slate-400 uppercase">Start</span>
                        <span className="text-[10px] font-bold text-slate-900">{new Date(project.timeline.start).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}</span>
                      </div>
                      <div className="absolute top-0 right-4 flex flex-col items-end text-right">
                        <span className="text-[8px] font-bold text-slate-400 uppercase">End</span>
                        <span className="text-[10px] font-bold text-slate-900">{new Date(project.timeline.end).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}</span>
                      </div>

                      {/* Milestones */}
                      {project.timeline.milestones?.map((milestone) => {
                        const start = new Date(project.timeline.start).getTime();
                        const end = new Date(project.timeline.end).getTime();
                        const current = new Date(milestone.date).getTime();
                        const position = ((current - start) / (end - start)) * 100;
                        
                        return (
                          <div 
                            key={milestone.id}
                            className="absolute top-[38px] -translate-x-1/2 group"
                            style={{ left: `${Math.max(0, Math.min(100, position))}%` }}
                          >
                            <div className={cn(
                              "w-3 h-3 rounded-full border-2 border-white shadow-sm transition-all group-hover:scale-150 z-20",
                              milestone.completed ? "bg-emerald-500" : "bg-slate-300"
                            )} />
                            <div className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                              <div className="bg-slate-900 text-white text-[8px] font-bold px-2 py-1 rounded shadow-lg">
                                {milestone.title} ({new Date(milestone.date).toLocaleDateString()})
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Current Progress Indicator */}
                      <div 
                        className="absolute top-[34px] -translate-x-1/2 z-30"
                        style={{ left: `${project.timeline.progress}%` }}
                      >
                        <div className="w-5 h-5 rounded-full bg-white border-4 border-orange-500 shadow-lg flex items-center justify-center">
                          <span className="text-[8px] font-black text-orange-600">{project.timeline.progress}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Budget</p>
                      <p className="text-lg font-bold text-slate-900">${(project.budget / 1000000).toFixed(1)}M</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Spent</p>
                      <p className="text-lg font-bold text-slate-900">${(project.spent / 1000000).toFixed(1)}M</p>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="p-6 bg-slate-900 rounded-3xl text-white">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Timeline Schedule</p>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                        <Calendar size={16} className="text-orange-500" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Start Date</p>
                        <p className="text-sm font-bold">{new Date(project.timeline.start).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                        <Zap size={16} className="text-blue-500" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Target Completion</p>
                        <p className="text-sm font-bold">{new Date(project.timeline.end).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Feed */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Activity size={20} className="text-orange-500" />
                    Recent Activity
                  </h4>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {project.statusUpdates?.length || 0} Updates
                  </span>
                </div>

                <div className="space-y-6 mb-8">
                  {project.statusUpdates && project.statusUpdates.length > 0 ? (
                    project.statusUpdates.slice().reverse().map((update, idx) => (
                      <div key={update.id} className="relative pl-8">
                        {idx !== (project.statusUpdates?.length || 0) - 1 && (
                          <div className="absolute left-[11px] top-6 bottom-[-24px] w-0.5 bg-slate-100" />
                        )}
                        <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border-2 border-orange-500 flex items-center justify-center z-10">
                          <div className="w-2 h-2 rounded-full bg-orange-500" />
                        </div>
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-xs font-bold text-slate-900">{update.author}</p>
                            <p className="text-[10px] font-bold text-slate-400">{new Date(update.date).toLocaleDateString()}</p>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">{update.content}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                      <p className="text-slate-400 text-sm">No recent activity reported.</p>
                    </div>
                  )}
                </div>

                {/* Add Update Form */}
                <form onSubmit={handleSubmit} className="bg-slate-900 p-6 rounded-3xl shadow-xl">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Post Status Update</label>
                  <div className="flex gap-3">
                    <textarea 
                      value={newUpdate}
                      onChange={(e) => setNewUpdate(e.target.value)}
                      placeholder="Share project progress or blockers..."
                      className="flex-1 bg-white/10 border border-white/20 rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-orange-500 transition-all h-20 resize-none"
                    />
                    <button 
                      type="submit"
                      disabled={!newUpdate.trim()}
                      className="px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const NewProjectModal = ({ isOpen, onClose, onAdd }: { isOpen: boolean, onClose: () => void, onAdd: (p: ProjectData) => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    clientName: '',
    budget: '',
    status: 'Planning',
    health: 'On Track',
    category: 'Commercial',
    startDate: '',
    endDate: '',
    progress: '0',
    initialUpdate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProject: ProjectData = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      clientName: formData.clientName,
      budget: parseFloat(formData.budget),
      spent: 0,
      status: formData.status as any,
      health: formData.health as any,
      category: formData.category as any,
      timeline: {
        start: formData.startDate,
        end: formData.endDate,
        progress: parseInt(formData.progress)
      },
      risks: [],
      statusUpdates: formData.initialUpdate ? [
        {
          id: Math.random().toString(36).substr(2, 9),
          content: formData.initialUpdate,
          date: new Date().toISOString().split('T')[0],
          author: 'Archana K.' // Defaulting to current user for now
        }
      ] : []
    };
    onAdd(newProject);
    onClose();
    setFormData({ name: '', clientName: '', budget: '', status: 'Planning', health: 'On Track', category: 'Commercial', startDate: '', endDate: '', progress: '0', initialUpdate: '' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Create New Project</h3>
              <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Name</label>
                  <input 
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Skyline Residences"
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Client Name</label>
                  <input 
                    required
                    value={formData.clientName}
                    onChange={e => setFormData({...formData, clientName: e.target.value})}
                    placeholder="e.g. Skyline Group"
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Budget ($)</label>
                  <input 
                    required
                    type="number"
                    value={formData.budget}
                    onChange={e => setFormData({...formData, budget: e.target.value})}
                    placeholder="e.g. 12500000"
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option>Commercial</option>
                    <option>Residential</option>
                    <option>Industrial</option>
                    <option>Infrastructure</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Status</label>
                  <select 
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option>Planning</option>
                    <option>In Progress</option>
                    <option>On Hold</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Health</label>
                  <select 
                    value={formData.health}
                    onChange={e => setFormData({...formData, health: e.target.value})}
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option>On Track</option>
                    <option>At Risk</option>
                    <option>Delayed</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Start Date</label>
                  <input 
                    required
                    type="date"
                    value={formData.startDate}
                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">End Date</label>
                  <input 
                    required
                    type="date"
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                    className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Progress (%)</label>
                  <span className="text-xs font-bold text-orange-500">{formData.progress}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100"
                  value={formData.progress}
                  onChange={e => setFormData({...formData, progress: e.target.value})}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Status Update</label>
                <textarea 
                  value={formData.initialUpdate}
                  onChange={e => setFormData({...formData, initialUpdate: e.target.value})}
                  placeholder="Brief update on project kickoff or current status..."
                  className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none h-24 resize-none"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
                >
                  Create Project
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const DocumentVaultView = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-8"
  >
    <div className="flex justify-between items-end">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Document Vault</h2>
        <p className="text-slate-500">Access all project blueprints, contracts, and reports.</p>
      </div>
      <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors shadow-lg shadow-orange-100">
        <Plus size={18} />
        <span>Upload Document</span>
      </button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {['Blueprints', 'Contracts', 'Reports', 'Permits'].map((cat) => (
        <div key={cat} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group">
          <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors mb-4">
            <FileText size={24} />
          </div>
          <h4 className="font-bold text-slate-900">{cat}</h4>
          <p className="text-xs text-slate-500">12 files • 145 MB</p>
        </div>
      ))}
    </div>

    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-bold text-slate-900">Recent Files</h3>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Filter size={18} /></button>
          <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Search size={18} /></button>
        </div>
      </div>
      <div className="divide-y divide-slate-50">
        {MOCK_DOCUMENTS.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between p-6 hover:bg-slate-50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-orange-500 transition-colors">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{doc.type} • {doc.date} • {doc.size}</p>
              </div>
            </div>
            <button className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-orange-500 hover:text-white transition-all">
              <Download size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

const MeetingSchedulerView = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-8"
  >
    <div className="flex justify-between items-end">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Meeting Scheduler</h2>
        <p className="text-slate-500">Book time with Accurise experts and consultants.</p>
      </div>
      <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors">
        <CalendarDays size={18} />
        <span>Book New Meeting</span>
      </button>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Upcoming Meetings</h3>
          <div className="space-y-4">
            {MOCK_MEETINGS.map((meeting) => (
              <div key={meeting.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-orange-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex flex-col items-center justify-center shadow-sm">
                    <span className="text-[10px] font-bold text-orange-500 uppercase">{meeting.date.split('-')[1]}</span>
                    <span className="text-lg font-bold text-slate-900 leading-none">{meeting.date.split('-')[2]}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{meeting.title}</h4>
                    <p className="text-xs text-slate-500">{meeting.time} with {meeting.consultant}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-white rounded-lg text-slate-400"><Video size={18} /></button>
                  <button className="p-2 hover:bg-white rounded-lg text-slate-400"><MoreVertical size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-orange-500 text-white p-8 rounded-3xl shadow-xl shadow-orange-100">
          <h3 className="font-bold mb-4">Need urgent help?</h3>
          <p className="text-sm text-orange-50/80 mb-6 leading-relaxed">Our senior consultants are available for emergency consultations within 24 hours.</p>
          <button className="w-full py-3 bg-white text-orange-500 rounded-xl font-bold text-sm hover:bg-orange-50 transition-colors">
            Request Priority Call
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-4">Available Consultants</h4>
          <div className="space-y-4">
            {[
              { name: 'Sarah Jenkins', role: 'Structural Expert', img: 'SJ' },
              { name: 'Michael Chen', role: 'Cost Consultant', img: 'MC' },
              { name: 'David Ross', role: 'Risk Analyst', img: 'DR' }
            ].map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">{c.img}</div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{c.name}</p>
                    <p className="text-[10px] text-slate-500">{c.role}</p>
                  </div>
                </div>
                <button className="text-[10px] font-bold text-orange-500 hover:text-orange-600">View Slots</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const AdminView = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className="space-y-8"
  >
    <div className="flex justify-between items-end">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">System Administration</h2>
        <p className="text-slate-500">Manage users, permissions, and system-wide settings.</p>
      </div>
      <div className="flex gap-3">
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 transition-colors">
          <Settings size={18} />
          <span>Settings</span>
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors">
          <Plus size={18} />
          <span>Add User</span>
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><Users size={20} /></div>
          <div>
            <p className="text-2xl font-bold text-slate-900">1,284</p>
            <p className="text-xs text-slate-500 font-medium uppercase">Total Users</p>
          </div>
        </div>
        <div className="h-1 bg-slate-50 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 w-[75%]" />
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600"><Shield size={20} /></div>
          <div>
            <p className="text-2xl font-bold text-slate-900">12</p>
            <p className="text-xs text-slate-500 font-medium uppercase">Active Admins</p>
          </div>
        </div>
        <div className="h-1 bg-slate-50 rounded-full overflow-hidden">
          <div className="h-full bg-orange-500 w-[40%]" />
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600"><CheckCircle2 size={20} /></div>
          <div>
            <p className="text-2xl font-bold text-slate-900">99.9%</p>
            <p className="text-xs text-slate-500 font-medium uppercase">System Uptime</p>
          </div>
        </div>
        <div className="h-1 bg-slate-50 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 w-[99%]" />
        </div>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-bold text-slate-900">User Management</h3>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors">All Roles</button>
          <button className="px-3 py-1.5 text-slate-400 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors">Active Only</button>
        </div>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50/50 border-b border-slate-100">
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">User</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Role</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Active</th>
            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {MOCK_USERS.map((user) => (
            <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="text-[10px] text-slate-500">{user.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-5">
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  user.role === 'admin' ? "bg-orange-50 text-orange-600" :
                  user.role === 'employee' ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-600"
                )}>
                  {user.role}
                </span>
              </td>
              <td className="px-6 py-5">
                <p className="text-xs text-slate-500">{user.lastActive}</p>
              </td>
              <td className="px-6 py-5 text-right">
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400">
                  <MoreVertical size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </motion.div>
);

const RiskMitigationModal = ({ 
  isOpen, 
  onClose, 
  project, 
  onUpdateProject 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  project: ProjectData | null,
  onUpdateProject: (project: ProjectData) => void
}) => {
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);
  const [showNewStepForm, setShowNewStepForm] = useState(false);
  const [newStep, setNewStep] = useState({ description: '', owner: '', dueDate: '', status: 'Pending' as const });

  if (!project) return null;

  const handleAddMitigationStep = (riskId: string) => {
    if (!newStep.description || !newStep.owner || !newStep.dueDate) return;
    
    const updatedProject = {
      ...project,
      risks: project.risks.map(r => {
        if (r.id === riskId) {
          const step: MitigationStep = {
            id: Math.random().toString(36).substr(2, 9),
            ...newStep
          };
          return {
            ...r,
            mitigationSteps: [...(r.mitigationSteps || []), step]
          };
        }
        return r;
      })
    };
    
    onUpdateProject(updatedProject);
    setNewStep({ description: '', owner: '', dueDate: '', status: 'Pending' });
    setShowNewStepForm(false);
  };

  const handleUpdateStepStatus = (riskId: string, stepId: string, status: MitigationStep['status']) => {
    const updatedProject = {
      ...project,
      risks: project.risks.map(r => {
        if (r.id === riskId) {
          return {
            ...r,
            mitigationSteps: r.mitigationSteps?.map(s => s.id === stepId ? { ...s, status } : s)
          };
        }
        return r;
      })
    };
    
    onUpdateProject(updatedProject);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[120] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 shadow-sm">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Risk Mitigation Workflow</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project: {project.name}</p>
                </div>
              </div>
              <button 
                onClick={() => { onClose(); setSelectedRiskId(null); }} 
                className="p-3 hover:bg-white rounded-2xl text-slate-400 transition-all shadow-sm"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              {!selectedRiskId ? (
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Identified Risks</p>
                  {project.risks.map((risk) => (
                    <button 
                      key={risk.id} 
                      onClick={() => setSelectedRiskId(risk.id)}
                      className="w-full text-left p-6 rounded-3xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider",
                          risk.severity === 'Critical' ? "bg-rose-100 text-rose-700" :
                          risk.severity === 'High' ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
                        )}>
                          {risk.severity} Severity
                        </span>
                        <ArrowRight size={16} className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                      </div>
                      <p className="font-bold text-slate-900 mb-2">{risk.description}</p>
                      <div className="flex items-center gap-4 text-[10px] text-slate-500 font-medium">
                        <span className="flex items-center gap-1"><Shield size={12} /> {risk.mitigationSteps?.length || 0} Steps</span>
                        <span className="flex items-center gap-1"><Target size={12} /> {risk.category}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  <button 
                    onClick={() => setSelectedRiskId(null)}
                    className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors text-[10px] font-bold uppercase tracking-widest"
                  >
                    <ArrowLeft size={14} /> Back to Risks
                  </button>

                  {(() => {
                    const risk = project.risks.find(r => r.id === selectedRiskId);
                    if (!risk) return null;

                    return (
                      <>
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                          <h4 className="font-bold text-slate-900 mb-2">{risk.description}</h4>
                          <p className="text-xs text-slate-500 leading-relaxed italic">Strategy: {risk.mitigation}</p>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-6">
                            <h5 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Mitigation Steps</h5>
                            <button 
                              onClick={() => setShowNewStepForm(true)}
                              className="flex items-center gap-2 text-[10px] font-bold text-orange-500 hover:text-orange-600 uppercase tracking-widest"
                            >
                              <Plus size={14} /> Add Step
                            </button>
                          </div>

                          <div className="space-y-4">
                            {risk.mitigationSteps?.map((step) => (
                              <div key={step.id} className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex justify-between items-start mb-3">
                                  <p className="text-sm font-bold text-slate-900">{step.description}</p>
                                  <select 
                                    value={step.status}
                                    onChange={(e) => handleUpdateStepStatus(risk.id, step.id, e.target.value as any)}
                                    className={cn(
                                      "text-[10px] font-bold px-2 py-1 rounded-lg border-none focus:ring-0 cursor-pointer",
                                      step.status === 'Completed' ? "bg-emerald-50 text-emerald-600" :
                                      step.status === 'In Progress' ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-600"
                                    )}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                  </select>
                                </div>
                                <div className="flex items-center gap-6">
                                  <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-500">
                                      {step.owner.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-500 uppercase">{step.owner}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-slate-400">
                                    <Calendar size={12} />
                                    <span className="text-[10px] font-bold uppercase">{new Date(step.dueDate).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                            ))}

                            {showNewStepForm && (
                              <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-6 bg-slate-900 rounded-3xl shadow-xl space-y-4"
                              >
                                <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">New Mitigation Step</p>
                                <input 
                                  type="text"
                                  placeholder="Step description..."
                                  value={newStep.description}
                                  onChange={(e) => setNewStep({ ...newStep, description: e.target.value })}
                                  className="w-full bg-white/10 border border-white/20 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-orange-500"
                                />
                                <div className="grid grid-cols-2 gap-4">
                                  <input 
                                    type="text"
                                    placeholder="Owner name"
                                    value={newStep.owner}
                                    onChange={(e) => setNewStep({ ...newStep, owner: e.target.value })}
                                    className="bg-white/10 border border-white/20 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-orange-500"
                                  />
                                  <input 
                                    type="date"
                                    value={newStep.dueDate}
                                    onChange={(e) => setNewStep({ ...newStep, dueDate: e.target.value })}
                                    className="bg-white/10 border border-white/20 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-orange-500"
                                  />
                                </div>
                                <div className="flex gap-2 pt-2">
                                  <button 
                                    onClick={() => handleAddMitigationStep(risk.id)}
                                    className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-sm transition-all"
                                  >
                                    Save Step
                                  </button>
                                  <button 
                                    onClick={() => setShowNewStepForm(false)}
                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-sm transition-all"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50/50">
              <button 
                onClick={() => { onClose(); setSelectedRiskId(null); }} 
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg"
              >
                Close Workflow
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const ExecutiveView = ({ 
  projects, 
  onNavigate, 
  profilePhoto, 
  onUpdatePhoto,
  onUpdateProject
}: { 
  projects: ProjectData[], 
  onNavigate: (tab: string, projectId?: string) => void,
  profilePhoto: string,
  onUpdatePhoto: () => void,
  onUpdateProject: (project: ProjectData) => void
}) => {
  const [matrixFilter, setMatrixFilter] = useState('All');
  const [showRiskDetail, setShowRiskDetail] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showKPIInfo, setShowKPIInfo] = useState<string | null>(null);
  const [showRiskMatrix, setShowRiskMatrix] = useState(false);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Good morning, Berkay. I've analyzed the Q3 risk profile. The 2 critical cases in Singapore require immediate attention to maintain the 94% health target." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [nextOptions, setNextOptions] = useState<string[]>([]);

  const handleSendChat = async (text?: string) => {
    const messageText = text || chatInput;
    if (!messageText.trim() || isChatTyping) return;

    const userMessage: ChatMessage = { role: 'user', content: messageText };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatTyping(true);
    setNextOptions([]);

    try {
      const response = await getProjectAdvice([...chatMessages, userMessage]);
      setChatMessages(prev => [...prev, { role: 'model', content: response }]);
      
      // Dynamic follow-up options
      if (messageText.toLowerCase().includes('risk')) {
        setNextOptions(['View Risk Matrix', 'Mitigation Costs', 'Insurance Impact']);
      } else if (messageText.toLowerCase().includes('budget')) {
        setNextOptions(['Optimise Allocation', 'Q4 Projections', 'Vendor Audits']);
      } else {
        setNextOptions(['Deep Dive Analysis', 'Strategic Roadmap', 'Executive Summary']);
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      setChatMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I'm having trouble connecting to the strategic advisor right now. Please try again later." }]);
    } finally {
      setIsChatTyping(false);
    }
  };

  const totalValue = projects.reduce((acc, p) => acc + p.budget, 0);
  const totalSpent = projects.reduce((acc, p) => acc + p.spent, 0);
  const avgProgress = projects.reduce((acc, p) => acc + p.timeline.progress, 0) / projects.length;
  
  const categoryData = [
    { name: 'Commercial', value: projects.filter(p => p.category === 'Commercial').length, color: '#3b82f6' },
    { name: 'Residential', value: projects.filter(p => p.category === 'Residential').length, color: '#f97316' },
    { name: 'Industrial', value: projects.filter(p => p.category === 'Industrial').length, color: '#10b981' },
    { name: 'Infrastructure', value: projects.filter(p => p.category === 'Infrastructure').length, color: '#8b5cf6' },
  ].filter(c => c.value > 0);

  const filteredProjects = matrixFilter === 'All' 
    ? projects 
    : projects.filter(p => p.health === matrixFilter || p.category === matrixFilter);

  const milestones = [
    { id: 'p1', title: 'Skyline Phase II Completion', date: 'Dec 2026', status: 'On Track', projectId: '1' },
    { id: 'p2', title: 'Global Sustainability Audit', date: 'May 2025', status: 'Urgent', projectId: '2' },
    { id: 'p3', title: 'New Market Entry: Singapore', date: 'Aug 2025', status: 'Planning', projectId: '3' },
    { id: 'p4', title: 'AI Integration Rollout', date: 'Oct 2025', status: 'On Track', projectId: '1' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Formal Executive Profile Header */}
      <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50 skew-x-12 translate-x-20" />
        
        <div className="relative flex flex-col lg:flex-row items-center lg:items-start gap-12">
          {/* Profile Image with Formal Controls */}
          <div className="relative group">
            <div className="w-44 h-44 rounded-2xl overflow-hidden border-4 border-white shadow-2xl bg-slate-100">
              <img 
                src={profilePhoto} 
                alt="Berkay Baykal"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={onUpdatePhoto}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-2"
              >
                <Camera size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Update Photo</span>
              </button>
            </div>
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg whitespace-nowrap">
              Executive Office
            </div>
          </div>

          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="text-4xl font-serif font-bold text-slate-900 mb-2">Berkay Baykal</h2>
                <div className="flex items-center justify-center lg:justify-start gap-3">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-[0.3em]">Founder & Chief Executive Officer</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button 
                  onClick={() => onNavigate('advisor')}
                  className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm transition-all shadow-lg flex items-center gap-2 group"
                >
                  <MessageSquare size={18} className="group-hover:scale-110 transition-transform" />
                  Open Strategic Chat
                </button>
                <button 
                  onClick={() => setShowReportModal(true)}
                  className="px-8 py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-orange-200 flex items-center gap-2 group"
                >
                  <FileText size={18} className="group-hover:scale-110 transition-transform" />
                  Generate AI Report
                </button>
              </div>
            </div>

            {/* Top 3 Strategic KPIs with Redirection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <button 
                onClick={() => setShowKPIInfo('Portfolio Health')}
                className="group p-6 bg-slate-50 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 rounded-2xl border border-slate-100 transition-all text-left"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <Activity size={20} />
                  </div>
                  <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Portfolio Health</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900">94%</span>
                  <span className="text-xs font-bold text-emerald-600">Optimal</span>
                </div>
                <p className="mt-2 text-[10px] text-slate-500 leading-relaxed">Click to analyze the 6% variance factors in current projects.</p>
              </button>

              <button 
                onClick={() => setShowKPIInfo('Budget Efficiency')}
                className="group p-6 bg-slate-50 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 rounded-2xl border border-slate-100 transition-all text-left"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <DollarSign size={20} />
                  </div>
                  <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Budget Efficiency</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900">82%</span>
                  <span className="text-xs font-bold text-blue-600">Utilization</span>
                </div>
                <p className="mt-2 text-[10px] text-slate-500 leading-relaxed">View detailed capital expenditure vs. strategic allocation.</p>
              </button>

              <button 
                onClick={() => setShowKPIInfo('Strategic Alignment')}
                className="group p-6 bg-slate-50 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 rounded-2xl border border-slate-100 transition-all text-left"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                    <Target size={20} />
                  </div>
                  <ArrowRight size={16} className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Strategic Alignment</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900">88%</span>
                  <span className="text-xs font-bold text-orange-600">On Track</span>
                </div>
                <p className="mt-2 text-[10px] text-slate-500 leading-relaxed">Track progress against Net Zero 2030 and expansion goals.</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Master Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Asset Value" value={`$${(totalValue / 1000000).toFixed(1)}M`} change="+15%" icon={DollarSign} trend="up" />
        <StatCard title="Capital Utilization" value={`${((totalSpent / totalValue) * 100).toFixed(1)}%`} change="+2.4%" icon={Activity} trend="up" />
        <StatCard title="Strategic Progress" value={`${avgProgress.toFixed(0)}%`} change="+4.2%" icon={Zap} trend="up" />
        <StatCard title="Active Risks" value={projects.reduce((acc, p) => acc + p.risks.length, 0).toString()} change="-12%" icon={AlertTriangle} trend="down" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Financial Performance Chart */}
        <div id="financial-performance" className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Portfolio Financial Performance</h3>
              <p className="text-sm text-slate-500">Aggregated budget vs. actual expenditure across all sectors.</p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-[10px] font-bold text-orange-700">Budget</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-[10px] font-bold text-blue-700">Actual</span>
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projects.map(p => ({ name: p.name.split(' ')[0], budget: p.budget / 1000000, spent: p.spent / 1000000 }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `$${v}M`} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="budget" fill="#f97316" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="spent" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio Distribution */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-2">Sector Distribution</h3>
          <p className="text-sm text-slate-500 mb-8">Portfolio balance by project category.</p>
          <div className="h-[250px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-2xl font-bold text-slate-900">{projects.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Projects</p>
            </div>
          </div>
          <div className="mt-8 space-y-4">
            {categoryData.map((c, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-sm font-medium text-slate-600">{c.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{((c.value / projects.length) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Strategic Milestones (Replaced Resource Allocation) */}
        <div id="strategic-milestones" className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Target className="text-orange-500" size={20} />
              Strategic Milestones
            </h3>
            <button className="text-[10px] font-bold text-orange-500 uppercase tracking-widest hover:underline">Track All</button>
          </div>
          <div className="space-y-6">
            {milestones.map((m, i) => (
              <div 
                key={i} 
                className="group flex gap-4 cursor-pointer p-2 -m-2 rounded-xl hover:bg-slate-50 transition-all"
                onClick={() => onNavigate('portfolio', m.projectId)}
              >
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-3 h-3 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.4)] transition-transform group-hover:scale-125",
                    m.status === 'Urgent' ? "bg-rose-500" : m.status === 'Planning' ? "bg-blue-500" : "bg-orange-500"
                  )} />
                  {i !== milestones.length - 1 && <div className="w-0.5 h-full bg-slate-100 my-1" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{m.title}</p>
                    <ArrowUpRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-500 font-medium">{m.date}</span>
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded",
                      m.status === 'Urgent' ? "bg-rose-50 text-rose-600" : 
                      m.status === 'Planning' ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-600"
                    )}>{m.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-colors">
            View Strategic Roadmap
          </button>
        </div>

        {/* Executive Project Matrix (Optimized) */}
        <div id="project-matrix" className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Executive Project Matrix</h3>
              <p className="text-sm text-slate-500">Real-time oversight of critical performance vectors.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex bg-slate-100 p-1 rounded-xl">
                {['All', 'On Track', 'At Risk', 'Delayed'].map(f => (
                  <button
                    key={f}
                    onClick={() => setMatrixFilter(f)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all",
                      matrixFilter === f ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition-colors">
                <Search size={18} />
              </button>
            </div>
          </div>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredProjects.map(project => (
              <div key={project.id} className="group p-4 rounded-2xl border border-slate-50 hover:border-slate-200 hover:bg-slate-50/50 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-[240px]">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg",
                      project.health === 'On Track' ? "bg-emerald-500" : 
                      project.health === 'At Risk' ? "bg-orange-500" : "bg-rose-500"
                    )}>
                      {project.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{project.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{project.category}</span>
                        <span className="text-[9px] font-bold text-slate-500">ID: {project.id.padStart(4, '0')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Financials</p>
                      <p className="text-xs font-bold text-slate-700">${(project.spent / 1000000).toFixed(1)}M / ${(project.budget / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Progress</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden max-w-[50px]">
                          <div className="h-full bg-slate-900" style={{ width: `${project.timeline.progress}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-700">{project.timeline.progress}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Health</p>
                      <span className={cn(
                        "text-xs font-bold",
                        project.health === 'On Track' ? "text-emerald-600" : 
                        project.health === 'At Risk' ? "text-orange-600" : "text-rose-600"
                      )}>{project.health}</span>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Risks</p>
                      <button 
                        onClick={() => setShowRiskDetail(project.id)}
                        className={cn(
                          "text-xs font-bold underline underline-offset-4",
                          project.risks.length > 0 ? "text-rose-500" : "text-emerald-500"
                        )}
                      >
                        {project.risks.length} Active
                      </button>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => onNavigate('portfolio', project.id)}
                    className="p-2 hover:bg-slate-900 hover:text-white rounded-lg text-slate-400 transition-all"
                  >
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Portfolio Risk Heatmap with Flip Cards */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Portfolio Risk Heatmap</h3>
              <p className="text-sm text-slate-500">Interactive matrix: Impact vs. Probability.</p>
            </div>
            <button 
              onClick={() => setShowRiskMatrix(true)}
              className="text-xs font-bold text-orange-500 hover:text-orange-600 transition-colors"
            >
              View Detailed Matrix
            </button>
          </div>
          
          <div className="grid grid-cols-3 grid-rows-3 gap-4 h-[350px]">
            {[
              { label: 'Critical', count: 2, color: 'bg-rose-500', detail: 'Supply chain delays in Skyline Phase II and regulatory hurdles in Singapore.' },
              { label: 'High Risk', count: 3, color: 'bg-rose-400', detail: 'Labor shortages in 3 residential projects affecting Q3 timelines.' },
              { label: 'Monitor', count: 5, color: 'bg-orange-400', detail: 'Material cost fluctuations within 5% margin of error.' },
              { label: 'Moderate', count: 4, color: 'bg-orange-300', detail: 'Minor weather delays in infrastructure sector.' },
              { label: 'Stable', count: 8, color: 'bg-emerald-400', detail: 'Operational efficiency exceeding benchmarks.' },
              { label: 'Optimal', count: 12, color: 'bg-emerald-500', detail: 'No significant risks identified in these projects.' },
              { label: 'Low', count: 6, color: 'bg-blue-400', detail: 'Standard operational risks under control.' },
              { label: 'Insignificant', count: 9, color: 'bg-blue-300', detail: 'Negligible impact factors.' },
              { label: 'Mitigated', count: 15, color: 'bg-slate-400', detail: 'Previously identified risks successfully resolved.' },
            ].map((cell, i) => (
              <div 
                key={i} 
                className="relative perspective-1000 h-full w-full cursor-pointer"
                onClick={() => setFlippedCard(flippedCard === i ? null : i)}
              >
                <motion.div 
                  className="w-full h-full relative transition-all duration-500 preserve-3d"
                  animate={{ rotateY: flippedCard === i ? 180 : 0 }}
                >
                  {/* Front */}
                  <div className={cn(
                    "absolute inset-0 backface-hidden rounded-2xl flex flex-col items-center justify-center p-4 border border-white/20 shadow-sm",
                    cell.color, "text-white"
                  )}>
                    <span className="text-3xl font-bold">{cell.count}</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-80">{cell.label}</span>
                  </div>
                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-slate-900 text-white p-4 flex flex-col justify-center rotate-y-180">
                    <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-2">{cell.label} Context</p>
                    <p className="text-[11px] leading-relaxed text-slate-300">{cell.detail}</p>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Strategic Advisor Chat Interface */}
        <div className="bg-slate-900 rounded-3xl shadow-2xl p-8 text-white flex flex-col h-[480px]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="font-bold">Strategic Advisor</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AI-Powered Intelligence</p>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto mb-6 pr-2 custom-scrollbar">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={cn(
                  "rounded-2xl p-4 border",
                  msg.role === 'model' 
                    ? "bg-white/5 border-white/10" 
                    : "bg-orange-500/10 border-orange-500/20 text-right"
                )}
              >
                {msg.role === 'model' && (
                  <p className="text-[10px] text-orange-500 font-bold mb-2 uppercase tracking-widest">Advisor Insight</p>
                )}
                <p className="text-xs text-slate-300 leading-relaxed">
                  {msg.content}
                </p>
              </div>
            ))}
            {isChatTyping && (
              <div className="flex gap-2 items-center text-slate-500 px-4">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap gap-2 mb-2">
              {['Analyse Q3 Risk Profile', 'Generate Budget Forecast', 'Resource Optimization', 'Market Expansion Strategy'].map((suggestion) => (
                <button 
                  key={suggestion}
                  onClick={() => handleSendChat(suggestion)}
                  className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold transition-all text-left flex items-center gap-2 group"
                >
                  {suggestion}
                  <ArrowRight size={10} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>

            {nextOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4 p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
                <p className="w-full text-[9px] font-bold text-orange-500 uppercase tracking-widest mb-1">Follow-up Actions</p>
                {nextOptions.map((opt) => (
                  <button 
                    key={opt}
                    onClick={() => handleSendChat(opt)}
                    className="py-1.5 px-3 bg-orange-500/20 hover:bg-orange-500/30 rounded-lg text-[10px] font-bold text-orange-400 transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="relative mt-4">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Strategic Advisor..." 
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-orange-500 transition-all pr-12"
              />
              <button 
                type="submit"
                disabled={isChatTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-orange-500 rounded-lg disabled:opacity-50"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      <RiskMitigationModal 
        isOpen={!!showRiskDetail}
        onClose={() => setShowRiskDetail(null)}
        project={projects.find(p => p.id === showRiskDetail) || null}
        onUpdateProject={onUpdateProject}
      />

      {/* KPI Info Modal */}
      <AnimatePresence>
        {showKPIInfo && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-slate-100"
            >
              <h3 className="text-lg font-bold text-slate-900 mb-2">{showKPIInfo}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {showKPIInfo === 'Portfolio Health' && "Aggregated health score across all active projects. 94% indicates that the majority of projects are meeting their primary milestones and budget targets."}
                {showKPIInfo === 'Budget Efficiency' && "Measure of capital utilization vs. strategic allocation. 82% suggests high efficiency with room for strategic reinvestment."}
                {showKPIInfo === 'Strategic Alignment' && "Tracking progress against core organizational goals like Net Zero 2030 and global market expansion."}
              </p>
              <button 
                onClick={() => setShowKPIInfo(null)} 
                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Report Customization Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Custom AI Report</h3>
                <button onClick={() => setShowReportModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-6 mb-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sector Filter</label>
                  <select className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm">
                    <option>All Sectors</option>
                    <option>Commercial</option>
                    <option>Residential</option>
                    <option>Infrastructure</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Risk Threshold</label>
                  <select className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm">
                    <option>All Risks</option>
                    <option>Critical Only</option>
                    <option>High & Critical</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Budget Range</label>
                  <div className="flex gap-4">
                    <input type="text" placeholder="Min" className="w-1/2 bg-slate-50 border-slate-200 rounded-xl px-4 py-2 text-sm" />
                    <input type="text" placeholder="Max" className="w-1/2 bg-slate-50 border-slate-200 rounded-xl px-4 py-2 text-sm" />
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  alert('Generating customized AI report...');
                  setShowReportModal(false);
                }}
                className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
              >
                Generate Custom Report
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detailed Risk Matrix Modal */}
      <AnimatePresence>
        {showRiskMatrix && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] w-full max-w-4xl p-10 shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setShowRiskMatrix(false)}
                className="absolute top-8 right-8 p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-600 transition-all"
              >
                <X size={24} />
              </button>

              <div className="mb-10">
                <h3 className="text-3xl font-bold text-slate-900 mb-2">Detailed Portfolio Risk Matrix</h3>
                <p className="text-slate-500">Comprehensive cross-sector risk analysis and probability mapping.</p>
              </div>

              <div className="grid grid-cols-4 gap-6 mb-10">
                <div className="p-6 bg-rose-50 rounded-3xl border border-rose-100">
                  <p className="text-[10px] font-bold text-rose-600 uppercase tracking-widest mb-1">Critical</p>
                  <p className="text-2xl font-bold text-rose-900">2 Projects</p>
                </div>
                <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100">
                  <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-1">High</p>
                  <p className="text-2xl font-bold text-orange-900">3 Projects</p>
                </div>
                <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-1">Medium</p>
                  <p className="text-2xl font-bold text-amber-900">9 Projects</p>
                </div>
                <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Low</p>
                  <p className="text-2xl font-bold text-emerald-900">27 Projects</p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100">
                <div className="grid grid-cols-4 gap-4">
                  <div className="flex items-center justify-center font-bold text-slate-400 text-[10px] uppercase tracking-widest">Impact \ Prob</div>
                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">Low</div>
                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">Medium</div>
                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">High</div>
                  
                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">High</div>
                  <div className="h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-white font-bold">4</div>
                  <div className="h-20 bg-orange-500 rounded-2xl flex items-center justify-center text-white font-bold">3</div>
                  <div className="h-20 bg-rose-500 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-rose-200">2</div>

                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">Medium</div>
                  <div className="h-20 bg-emerald-400 rounded-2xl flex items-center justify-center text-white font-bold">8</div>
                  <div className="h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-white font-bold">5</div>
                  <div className="h-20 bg-orange-500 rounded-2xl flex items-center justify-center text-white font-bold">1</div>

                  <div className="flex items-center justify-center font-bold text-slate-900 text-xs">Low</div>
                  <div className="h-20 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold">15</div>
                  <div className="h-20 bg-emerald-400 rounded-2xl flex items-center justify-center text-white font-bold">9</div>
                  <div className="h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-white font-bold">3</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function App() {
  const [role, setRole] = useState<UserRole>('customer');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [projects, setProjects] = useState<ProjectData[]>(MOCK_PROJECTS);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isProjectDetailModalOpen, setIsProjectDetailModalOpen] = useState(false);
  const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<ProjectData | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: 'Hello! I am your Accurise AI Advisor. How can I help you with your construction project today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [mitigatingProjectId, setMitigatingProjectId] = useState<string | null>(null);
  const [previousTab, setPreviousTab] = useState<string | null>(null);
  const [profilePhoto, setProfilePhoto] = useState('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleNavigate = (tab: string, projectId?: string) => {
    setPreviousTab(activeTab);
    setActiveTab(tab);
    if (projectId) {
      setSelectedProjectId(projectId);
      // Give React time to switch tabs before scrolling
      setTimeout(() => {
        const element = document.getElementById(`project-row-${projectId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } else {
      setSelectedProjectId(null);
    }
  };

  const handleBackToExecutive = () => {
    setActiveTab('executive');
    setSelectedProjectId(null);
    setPreviousTab(null);
  };

  const handleUpdatePhoto = () => {
    const newPhoto = prompt('Enter new profile photo URL:', profilePhoto);
    if (newPhoto) setProfilePhoto(newPhoto);
  };

  const handleAddStatusUpdate = (projectId: string, content: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const newUpdate: StatusUpdate = {
          id: Math.random().toString(36).substr(2, 9),
          content,
          date: new Date().toISOString().split('T')[0],
          author: 'Archana K.'
        };
        const updatedProject = {
          ...p,
          statusUpdates: [...(p.statusUpdates || []), newUpdate]
        };
        if (selectedProjectForDetail?.id === projectId) {
          setSelectedProjectForDetail(updatedProject);
        }
        return updatedProject;
      }
      return p;
    }));
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (activeTab === 'overview' || activeTab === 'portfolio') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const advice = await getProjectAdvice([...messages, userMessage]);
      setMessages(prev => [...prev, { role: 'model', content: advice }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside 
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-72 bg-white border-r border-slate-200 flex flex-col z-50"
          >
            <div className="p-8">
              <div className="flex items-center gap-3 mb-10">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900">Accurise</h1>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-orange-500">Consulting</p>
                </div>
              </div>

              <nav className="space-y-2">
                {role === 'customer' && (
                  <>
                    <SidebarItem icon={LayoutDashboard} label="Overview" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
                    <SidebarItem icon={MessageSquare} label="AI Advisor" active={activeTab === 'advisor'} onClick={() => setActiveTab('advisor')} />
                    <SidebarItem icon={FileText} label="Document Vault" active={activeTab === 'vault'} onClick={() => setActiveTab('vault')} />
                    <SidebarItem icon={CalendarDays} label="Scheduler" active={activeTab === 'scheduler'} onClick={() => setActiveTab('scheduler')} />
                  </>
                )}
                {role === 'employee' && (
                  <>
                    <SidebarItem icon={Briefcase} label="Portfolio" active={activeTab === 'portfolio'} onClick={() => setActiveTab('portfolio')} />
                    <SidebarItem icon={MessageSquare} label="AI Advisor" active={activeTab === 'advisor'} onClick={() => setActiveTab('advisor')} />
                    <SidebarItem icon={AlertTriangle} label="Risk Matrix" active={activeTab === 'risks'} onClick={() => setActiveTab('risks')} />
                    <SidebarItem icon={Calculator} label="Cost Estimator" active={activeTab === 'estimator'} onClick={() => setActiveTab('estimator')} />
                  </>
                )}
                {role === 'admin' && (
                  <>
                    <SidebarItem icon={Shield} label="Admin Panel" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
                    <SidebarItem icon={Users} label="Users" active={activeTab === 'admin-users'} onClick={() => setActiveTab('admin-users')} />
                    <SidebarItem icon={Settings} label="System" active={activeTab === 'admin-system'} onClick={() => setActiveTab('admin-system')} />
                  </>
                )}
                {role === 'executive' && (
                  <>
                    <SidebarItem icon={Award} label="Master View" active={activeTab === 'executive'} onClick={() => setActiveTab('executive')} />
                    <SidebarItem icon={Briefcase} label="Portfolio" active={activeTab === 'portfolio'} onClick={() => setActiveTab('portfolio')} />
                    <SidebarItem icon={TrendingUp} label="Strategic" active={activeTab === 'strategic'} onClick={() => setActiveTab('strategic')} />
                  </>
                )}
              </nav>
            </div>

            <div className="mt-auto p-6 border-t border-slate-100">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                    <ArrowUpRight size={16} />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">Pro Version</p>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                  Unlock advanced visualization and multi-project tracking.
                </p>
                <button className="w-full py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors">
                  Upgrade Now
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{MOCK_PROJECT.name}</h2>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock size={12} />
                <span>Last updated 2 hours ago</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              {(['customer', 'employee', 'executive', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    setActiveTab(r === 'customer' ? 'overview' : r === 'employee' ? 'portfolio' : r === 'executive' ? 'executive' : 'admin');
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                    role === r ? "bg-white text-orange-500 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900">{role === 'executive' ? 'Berkay Baykal' : 'Archana K.'}</p>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{role}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-slate-200 overflow-hidden">
                {role === 'executive' ? (
                  <img 
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100&h=100" 
                    alt="BB" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : 'AK'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard 
                    title="Total Budget" 
                    value="$12.5M" 
                    change="+2.4%" 
                    icon={DollarSign} 
                    trend="up" 
                  />
                  <StatCard 
                    title="Actual Spent" 
                    value="$8.45M" 
                    change="-1.2%" 
                    icon={TrendingUp} 
                    trend="down" 
                  />
                  <StatCard 
                    title="Progress" 
                    value="68%" 
                    change="+5.0%" 
                    icon={BarChart3} 
                    trend="up" 
                  />
                  <StatCard 
                    title="Active Risks" 
                    value="4" 
                    change="0" 
                    icon={AlertTriangle} 
                    trend="up" 
                  />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Main Cost Chart */}
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Budget vs Actual</h3>
                        <p className="text-sm text-slate-500">Monthly expenditure tracking</p>
                      </div>
                      <select className="bg-slate-50 border-none text-xs font-bold rounded-lg px-3 py-2 text-slate-600 focus:ring-2 focus:ring-orange-500">
                        <option>Last 6 Months</option>
                        <option>Year to Date</option>
                      </select>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={COST_DATA}>
                          <defs>
                            <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="month" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 12, fill: '#64748b' }}
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 12, fill: '#64748b' }}
                            tickFormatter={(value) => `$${value/1000}k`}
                          />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Area type="monotone" dataKey="budget" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorBudget)" />
                          <Area type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Risk Distribution */}
                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Risk Distribution</h3>
                    <p className="text-sm text-slate-500 mb-6">By category impact</p>
                    <div className="h-[240px] w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={RISK_DISTRIBUTION}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={8}
                            dataKey="value"
                          >
                            {RISK_DISTRIBUTION.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-2xl font-bold text-slate-900">4</span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Total Risks</span>
                      </div>
                    </div>
                    <div className="mt-auto space-y-3">
                      {RISK_DISTRIBUTION.map((item) => (
                        <div key={item.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-xs font-medium text-slate-600">{item.name}</span>
                          </div>
                          <span className="text-xs font-bold text-slate-900">{item.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Timeline Section */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-lg font-bold text-slate-900">Project Timeline</h3>
                    <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                        <span>Completed</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-100" />
                        <span>Remaining</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${MOCK_PROJECT.timeline.progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="absolute top-0 left-0 h-full bg-orange-500 rounded-full shadow-sm"
                      />
                    </div>
                    <div className="flex justify-between text-sm font-bold text-slate-900">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Start Date</p>
                        <p>{MOCK_PROJECT.timeline.start}</p>
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Current Progress</p>
                        <p className="text-orange-500">{MOCK_PROJECT.timeline.progress}%</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Target Finish</p>
                        <p>{MOCK_PROJECT.timeline.end}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'advisor' && (
              <motion.div
                key="advisor"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex flex-col max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-100">
                      <MessageSquare size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Accurise AI Advisor</h3>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Online</span>
                      </div>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors">
                    <Plus size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex gap-4 max-w-[85%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold",
                        msg.role === 'user' ? "bg-slate-900 text-white" : "bg-orange-500 text-white"
                      )}>
                        {msg.role === 'user' ? 'U' : 'A'}
                      </div>
                      <div className={cn(
                        "p-4 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user' 
                          ? "bg-slate-900 text-white rounded-tr-none" 
                          : "bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none"
                      )}>
                        <div className="prose prose-sm prose-slate max-w-none">
                          <Markdown>{msg.content}</Markdown>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isTyping && (
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white">
                        A
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100">
                        <Loader2 className="animate-spin text-orange-500" size={18} />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-6 bg-slate-50 border-t border-slate-100">
                  <div className="relative">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about project risks, budget optimization, or planning..."
                      className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      className="absolute right-2 top-2 bottom-2 px-4 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-orange-200"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'estimator' && (
              <motion.div
                key="estimator"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-5xl mx-auto space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900">Cost Estimator</h2>
                    <p className="text-slate-500">Calculate preliminary project costs based on Accurise benchmarks.</p>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors shadow-lg">
                    <Plus size={18} />
                    <span>Save Estimate</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Type</label>
                          <select className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500">
                            <option>Residential High-Rise</option>
                            <option>Commercial Office</option>
                            <option>Industrial Warehouse</option>
                            <option>Infrastructure/Roads</option>
                          </select>
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Area (sq. ft.)</label>
                          <input type="number" defaultValue={150000} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500" />
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quality Grade</label>
                          <span className="text-xs font-bold text-orange-500">Premium</span>
                        </div>
                        <input type="range" className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          <span>Economy</span>
                          <span>Standard</span>
                          <span>Premium</span>
                          <span>Luxury</span>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-900 mb-6">Additional Factors</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            "Seismic Reinforcement",
                            "Smart Building Systems",
                            "LEED Gold Certification",
                            "Underground Parking",
                            "Mixed-Use Retail",
                            "Rooftop Amenities"
                          ].map((feature, i) => (
                            <label key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors group">
                              <div className="w-5 h-5 rounded border-2 border-slate-300 flex items-center justify-center group-hover:border-orange-500 transition-colors">
                                <CheckCircle2 size={14} className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                              <span className="text-xs font-medium text-slate-700">{feature}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                      <h3 className="text-lg font-bold mb-6">Estimated Total</h3>
                      <div className="space-y-1 mb-8">
                        <p className="text-4xl font-bold">$14.2M</p>
                        <p className="text-slate-400 text-xs">+/- 15% Accuracy Range</p>
                      </div>
                      
                      <div className="space-y-4 mb-8">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Base Construction</span>
                          <span className="font-bold">$11.8M</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Soft Costs (Fees/Permits)</span>
                          <span className="font-bold">$1.4M</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Contingency (8%)</span>
                          <span className="font-bold">$1.0M</span>
                        </div>
                      </div>

                      <button className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-900/20">
                        Generate PDF Report
                      </button>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                      <h4 className="text-sm font-bold text-slate-900 mb-4">Market Insights</h4>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <TrendingUp size={16} className="text-orange-500 mt-0.5" />
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <span className="font-bold text-slate-900">Price Alert:</span> Concrete prices in your region have risen 4% this quarter.
                          </p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Calendar size={16} className="text-blue-500 mt-0.5" />
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <span className="font-bold text-slate-900">Timeline:</span> Average permit processing time is currently 14 weeks.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'risks' && (
              <motion.div
                key="risks"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900">Risk Matrix</h2>
                    <p className="text-slate-500">Identify and mitigate project uncertainties.</p>
                  </div>
                  <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                      Export CSV
                    </button>
                    <button className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-100">
                      Add New Risk
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-3">
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Risk Description</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Impact</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Probability</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {projects.flatMap(project => project.risks.map(risk => ({ ...risk, projectName: project.name, projectId: project.id }))).map((risk) => (
                            <tr key={`${risk.projectId}-${risk.id}`} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-5">
                                <p className="text-xs font-bold text-slate-500">{risk.projectName}</p>
                              </td>
                              <td className="px-6 py-5">
                                <p className="text-sm font-bold text-slate-900">{risk.description}</p>
                              </td>
                              <td className="px-6 py-5">
                                <span className={cn(
                                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                  risk.category === 'Financial' ? "bg-orange-50 text-orange-600" :
                                  risk.category === 'Technical' ? "bg-emerald-50 text-emerald-600" :
                                  risk.category === 'Operational' ? "bg-blue-50 text-blue-600" : "bg-rose-50 text-rose-600"
                                )}>
                                  {risk.category}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex justify-center">
                                  <div className={cn(
                                    "w-2.5 h-2.5 rounded-full",
                                    risk.impact === 'High' ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" :
                                    risk.impact === 'Medium' ? "bg-orange-500" : "bg-emerald-500"
                                  )} />
                                </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex justify-center">
                                  <div className={cn(
                                    "w-2.5 h-2.5 rounded-full",
                                    risk.probability === 'High' ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" :
                                    risk.probability === 'Medium' ? "bg-orange-500" : "bg-emerald-500"
                                  )} />
                                </div>
                              </td>
                              <td className="px-6 py-5 text-right">
                                <button 
                                  onClick={() => setMitigatingProjectId(risk.projectId)}
                                  className="text-xs font-bold text-orange-500 hover:text-orange-600"
                                >
                                  Mitigate
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                      <h3 className="text-lg font-bold text-slate-900 mb-6">Heat Map</h3>
                      <div className="grid grid-cols-3 grid-rows-3 gap-2 aspect-square">
                        {[...Array(9)].map((_, i) => {
                          const row = Math.floor(i / 3);
                          const col = i % 3;
                          let color = "bg-slate-50";
                          if (row === 0 && col === 2) color = "bg-rose-500";
                          else if (row === 0 && col === 1 || row === 1 && col === 2) color = "bg-orange-500";
                          else if (row === 1 && col === 1 || row === 0 && col === 0 || row === 2 && col === 2) color = "bg-amber-400";
                          else color = "bg-emerald-400";
                          
                          return (
                            <div key={i} className={cn("rounded-lg flex items-center justify-center text-white font-bold text-xs", color)}>
                              {(row === 0 && col === 2) ? "2" : (row === 1 && col === 2) ? "1" : (row === 2 && col === 0) ? "1" : ""}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-6 flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Low Impact</span>
                        <span>High Impact</span>
                      </div>
                    </div>

                    <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100">
                      <div className="flex items-center gap-3 mb-4 text-orange-600">
                        <AlertTriangle size={20} />
                        <h4 className="text-sm font-bold">Critical Alert</h4>
                      </div>
                      <p className="text-xs text-orange-800 leading-relaxed">
                        Two high-impact risks have been identified in the last 48 hours. Accurise recommends immediate mitigation planning for labor shortages.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'portfolio' && (
              <div className="space-y-6">
                {selectedProjectId && previousTab === 'executive' && (
                  <button 
                    onClick={handleBackToExecutive}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-xs uppercase tracking-widest mb-4 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Back to Executive Dashboard
                  </button>
                )}
                <PortfolioView 
                  projects={projects} 
                  onNewProject={() => setIsNewProjectModalOpen(true)} 
                  selectedProjectId={selectedProjectId}
                  onProjectClick={(p) => {
                    setSelectedProjectForDetail(p);
                    setIsProjectDetailModalOpen(true);
                  }}
                />
              </div>
            )}
            {activeTab === 'vault' && <DocumentVaultView />}
            {activeTab === 'scheduler' && <MeetingSchedulerView />}
            {activeTab === 'admin' && <AdminView />}
            {activeTab === 'admin-users' && <AdminView />}
            {activeTab === 'admin-system' && <AdminView />}
            {activeTab === 'executive' && (
              <ExecutiveView 
                projects={projects} 
                onNavigate={handleNavigate}
                profilePhoto={profilePhoto}
                onUpdatePhoto={handleUpdatePhoto}
                onUpdateProject={(updatedProject) => {
                  setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
                }}
              />
            )}
          </AnimatePresence>
        </div>

        <ProjectDetailModal 
          isOpen={isProjectDetailModalOpen}
          onClose={() => setIsProjectDetailModalOpen(false)}
          project={selectedProjectForDetail}
          onAddUpdate={handleAddStatusUpdate}
        />

        <NewProjectModal 
          isOpen={isNewProjectModalOpen} 
          onClose={() => setIsNewProjectModalOpen(false)}
          onAdd={(newProject) => setProjects([...projects, newProject])}
        />
      </main>
    </div>
  );
}
