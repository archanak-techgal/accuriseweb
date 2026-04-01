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
  Plus,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  X,
  FileText,
  Users,
  Settings,
  Shield,
  Briefcase,
  Download,
  Search,
  CalendarDays,
  Video,
  Target,
  Activity,
  Award,
  Zap,
  Camera,
  ArrowRight,
  Bot,
  ArrowLeft,
  Monitor,
  Folder,
  HardDrive,
  Cpu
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
  { name: 'Financial', value: 40, color: '#800000' },
  { name: 'Operational', value: 25, color: '#000080' },
  { name: 'Legal', value: 15, color: '#800000' },
  { name: 'Technical', value: 20, color: '#008000' },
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

// ============================================================
// Win2K Components
// ============================================================

// Title bar icon simulation
const WinIcon = ({ size = 14, color = '#000080' }: { size?: number, color?: string }) => (
  <div style={{ width: size, height: size, background: color, display: 'inline-block', flexShrink: 0 }} />
);

// Win2K window panel with title bar
const WinPanel = ({ title, icon: Icon, children, className = '', action }: { 
  title: string, 
  icon?: any, 
  children: React.ReactNode, 
  className?: string,
  action?: React.ReactNode
}) => (
  <div className={`win-window ${className}`} style={{ background: '#d4d0c8' }}>
    <div className="win-titlebar" style={{ 
      background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
      padding: '3px 6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {Icon && <Icon size={12} style={{ flexShrink: 0 }} />}
        <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma, Arial' }}>{title}</span>
      </div>
      {action && <div>{action}</div>}
    </div>
    <div style={{ padding: 8 }}>
      {children}
    </div>
  </div>
);

const WinBtn = ({ 
  onClick, 
  children, 
  disabled = false, 
  className = '',
  style = {}
}: { 
  onClick?: () => void, 
  children: React.ReactNode, 
  disabled?: boolean, 
  className?: string,
  style?: React.CSSProperties
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`win-btn ${className}`}
    style={{ 
      opacity: disabled ? 0.5 : 1, 
      cursor: disabled ? 'not-allowed' : 'pointer',
      ...style
    }}
  >
    {children}
  </button>
);

const StatCard = ({ title, value, change, icon: Icon, trend }: { title: string, value: string, change: string, icon: any, trend: 'up' | 'down' }) => (
  <div className="win-window" style={{ background: '#d4d0c8', padding: 0 }}>
    <div style={{ 
      background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
      padding: '3px 6px',
      display: 'flex',
      alignItems: 'center',
      gap: 4
    }}>
      <Icon size={12} color="white" />
      <span style={{ fontSize: 10, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>{title}</span>
    </div>
    <div style={{ padding: '8px 10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <span style={{ fontSize: 20, fontWeight: 'bold', color: '#000080', fontFamily: 'Tahoma' }}>{value}</span>
        <span style={{ 
          fontSize: 10, 
          color: trend === 'up' ? '#008000' : '#800000',
          fontFamily: 'Tahoma',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          {trend === 'up' ? '▲' : '▼'} {change}
        </span>
      </div>
    </div>
  </div>
);

// Win2K progress bar
const WinProgress = ({ value }: { value: number }) => (
  <div className="win-sunken" style={{ 
    height: 16, 
    background: '#fff', 
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{
      width: `${value}%`,
      height: '100%',
      background: 'repeating-linear-gradient(90deg, #3a6ea5 0px, #3a6ea5 8px, #6499cc 8px, #6499cc 10px)',
      transition: 'width 0.5s ease'
    }} />
    <span style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: 9,
      fontWeight: 'bold',
      color: value > 50 ? 'white' : '#000',
      fontFamily: 'Tahoma',
      mixBlendMode: 'difference',
      whiteSpace: 'nowrap'
    }}>{value}%</span>
  </div>
);

// Win2K badge/status label
const WinBadge = ({ text, color = '#d4d0c8', textColor = '#000' }: { text: string, color?: string, textColor?: string }) => (
  <span style={{
    display: 'inline-block',
    padding: '1px 4px',
    background: color,
    color: textColor,
    fontSize: 10,
    fontFamily: 'Tahoma',
    border: '1px solid',
    borderColor: '#808080 #ffffff #ffffff #808080'
  }}>{text}</span>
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
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {/* Toolbar */}
    <div className="win-window" style={{ background: '#d4d0c8', padding: 0 }}>
      <div style={{ 
        background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
        padding: '3px 6px',
        display: 'flex',
        alignItems: 'center',
        gap: 4
      }}>
        <Briefcase size={12} color="white" />
        <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Client Portfolio</span>
      </div>
      <div style={{ padding: '4px 6px', display: 'flex', alignItems: 'center', gap: 4, borderBottom: '1px solid #808080' }}>
        <WinBtn onClick={onNewProject} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Plus size={10} /> New Project
        </WinBtn>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
        }}>
          <div className="win-sunken" style={{ display: 'flex', alignItems: 'center', padding: '2px 4px', background: '#fff' }}>
            <Search size={10} style={{ marginRight: 2, color: '#808080' }} />
            <input 
              type="text" 
              placeholder="Search..." 
              style={{ 
                border: 'none', 
                outline: 'none', 
                fontSize: 11, 
                fontFamily: 'Tahoma',
                width: 120,
                background: 'transparent'
              }}
            />
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ padding: '4px 6px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
        <StatCard title="Active Projects" value={projects.length.toString()} change="+4" icon={Briefcase} trend="up" />
        <StatCard title="Total Value" value={`$${(projects.reduce((acc, p) => acc + p.budget, 0) / 1000000).toFixed(0)}M`} change="+12%" icon={DollarSign} trend="up" />
        <StatCard title="Avg. Progress" value={`${(projects.reduce((acc, p) => acc + p.timeline.progress, 0) / projects.length).toFixed(0)}%`} change="+2.4%" icon={TrendingUp} trend="up" />
        <StatCard title="Critical Risks" value="8" change="-2" icon={AlertTriangle} trend="down" />
      </div>

      {/* Table */}
      <div style={{ padding: '0 6px 6px' }}>
        <table className="win-table">
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Client</th>
              <th>Health</th>
              <th>Status</th>
              <th>Budget</th>
              <th>Progress</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr 
                key={project.id} 
                id={`project-row-${project.id}`}
                onClick={() => onProjectClick(project)}
                style={{ cursor: 'pointer' }}
                className={selectedProjectId === project.id ? 'selected' : ''}
              >
                <td>
                  <div style={{ fontWeight: 'bold', fontSize: 11 }}>{project.name}</div>
                  <div style={{ fontSize: 10, color: '#808080' }}>{project.category}</div>
                </td>
                <td style={{ fontSize: 11 }}>{project.clientName}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ 
                      width: 8, height: 8,
                      background: project.health === 'On Track' ? '#008000' : project.health === 'At Risk' ? '#ff8000' : '#ff0000'
                    }} />
                    <span style={{ fontSize: 10 }}>{project.health}</span>
                  </div>
                </td>
                <td>
                  <WinBadge 
                    text={project.status}
                    color={project.status === 'Completed' ? '#d4ffd4' : project.status === 'In Progress' ? '#d4d4ff' : '#d4d0c8'}
                  />
                </td>
                <td style={{ fontWeight: 'bold', fontSize: 11 }}>${(project.budget / 1000000).toFixed(1)}M</td>
                <td style={{ minWidth: 120 }}>
                  <WinProgress value={project.timeline.progress} />
                </td>
                <td>
                  <WinBtn onClick={() => onProjectClick(project)} style={{ minWidth: 40, padding: '1px 6px' }}>
                    Open
                  </WinBtn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

// Win2K Dialog
const WinDialog = ({ isOpen, onClose, title, children, icon: Icon, maxWidth = 600 }: {
  isOpen: boolean,
  onClose: () => void,
  title: string,
  children: React.ReactNode,
  icon?: any,
  maxWidth?: number
}) => (
  <AnimatePresence>
    {isOpen && (
      <div style={{ 
        position: 'fixed', inset: 0, zIndex: 110,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.4)'
      }}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          style={{
            width: '100%',
            maxWidth,
            background: '#d4d0c8',
            border: '2px solid',
            borderColor: '#ffffff #404040 #404040 #ffffff',
            boxShadow: '2px 2px 8px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }}
        >
          {/* Title bar */}
          <div style={{
            background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
            padding: '4px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'default',
            userSelect: 'none'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {Icon && <Icon size={12} color="white" />}
              <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>{title}</span>
            </div>
            {/* Win2K close button */}
            <button
              onClick={onClose}
              style={{
                width: 16, height: 14,
                background: '#d4d0c8',
                border: '2px solid',
                borderColor: '#ffffff #404040 #404040 #ffffff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                fontSize: 9,
                fontWeight: 'bold',
                fontFamily: 'Tahoma',
                lineHeight: 1,
                padding: 0
              }}
            >✕</button>
          </div>
          {/* Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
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
    <WinDialog isOpen={isOpen} onClose={onClose} title={`Project Details - ${project.name}`} icon={Folder} maxWidth={660}>
      {/* Health badge */}
      <div style={{ marginBottom: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
        <WinBadge 
          text={project.health}
          color={project.health === 'On Track' ? '#d4ffd4' : project.health === 'At Risk' ? '#ffd4a0' : '#ffd4d4'}
        />
        <span style={{ fontSize: 10, color: '#808080', fontFamily: 'Tahoma' }}>ID: {project.id} • {project.category}</span>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
        <div className="win-group" style={{ position: 'relative' }}>
          <span className="win-group-label">Budget</span>
          <div style={{ marginTop: 4, fontWeight: 'bold', fontSize: 14, fontFamily: 'Tahoma' }}>${(project.budget / 1000000).toFixed(1)}M</div>
        </div>
        <div className="win-group" style={{ position: 'relative' }}>
          <span className="win-group-label">Spent</span>
          <div style={{ marginTop: 4, fontWeight: 'bold', fontSize: 14, fontFamily: 'Tahoma', color: '#800000' }}>${(project.spent / 1000000).toFixed(1)}M</div>
        </div>
      </div>

      {/* Progress */}
      <div className="win-group" style={{ position: 'relative', marginBottom: 8 }}>
        <span className="win-group-label">Timeline Progress</span>
        <div style={{ marginTop: 8 }}>
          <WinProgress value={project.timeline.progress} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginTop: 4, fontFamily: 'Tahoma', color: '#808080' }}>
            <span>Start: {project.timeline.start}</span>
            <span>End: {project.timeline.end}</span>
          </div>
        </div>
      </div>

      {/* Status Updates */}
      <div className="win-group" style={{ position: 'relative', marginBottom: 8 }}>
        <span className="win-group-label">Status Updates ({project.statusUpdates?.length || 0})</span>
        <div style={{ marginTop: 8, maxHeight: 160, overflowY: 'auto' }}>
          {project.statusUpdates && project.statusUpdates.length > 0 ? (
            project.statusUpdates.slice().reverse().map((update) => (
              <div key={update.id} style={{ 
                marginBottom: 6, 
                padding: '4px 6px',
                background: '#fff',
                border: '1px solid #808080',
                fontSize: 11,
                fontFamily: 'Tahoma'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <strong>{update.author}</strong>
                  <span style={{ color: '#808080', fontSize: 10 }}>{new Date(update.date).toLocaleDateString()}</span>
                </div>
                <div style={{ color: '#404040' }}>{update.content}</div>
              </div>
            ))
          ) : (
            <div style={{ padding: 8, color: '#808080', textAlign: 'center', fontSize: 11, fontFamily: 'Tahoma' }}>
              No status updates available.
            </div>
          )}
        </div>
      </div>

      {/* Add Update */}
      <div className="win-group" style={{ position: 'relative', marginBottom: 8 }}>
        <span className="win-group-label">Post Status Update</span>
        <form onSubmit={handleSubmit} style={{ marginTop: 8 }}>
          <textarea
            value={newUpdate}
            onChange={(e) => setNewUpdate(e.target.value)}
            placeholder="Share project progress or blockers..."
            className="win-input"
            style={{ height: 60, resize: 'none', display: 'block', marginBottom: 6 }}
          />
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            <WinBtn onClick={onClose}>Cancel</WinBtn>
            <WinBtn disabled={!newUpdate.trim()} onClick={() => {
              if (!newUpdate.trim()) return;
              onAddUpdate(project.id, newUpdate);
              setNewUpdate('');
            }}>
              Post Update
            </WinBtn>
          </div>
        </form>
      </div>
    </WinDialog>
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
          author: 'Archana K.'
        }
      ] : []
    };
    onAdd(newProject);
    onClose();
    setFormData({ name: '', clientName: '', budget: '', status: 'Planning', health: 'On Track', category: 'Commercial', startDate: '', endDate: '', progress: '0', initialUpdate: '' });
  };

  return (
    <WinDialog isOpen={isOpen} onClose={onClose} title="Create New Project" icon={Plus} maxWidth={480}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Project Name:</label>
            <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="win-input" placeholder="e.g. Skyline Residences" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Client Name:</label>
            <input required value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} className="win-input" placeholder="e.g. Skyline Group" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Budget ($):</label>
            <input required type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="win-input" placeholder="e.g. 12500000" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Category:</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="win-select" style={{ width: '100%' }}>
              <option>Commercial</option>
              <option>Residential</option>
              <option>Industrial</option>
              <option>Infrastructure</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Initial Status:</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="win-select" style={{ width: '100%' }}>
              <option>Planning</option>
              <option>In Progress</option>
              <option>On Hold</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Initial Health:</label>
            <select value={formData.health} onChange={e => setFormData({...formData, health: e.target.value})} className="win-select" style={{ width: '100%' }}>
              <option>On Track</option>
              <option>At Risk</option>
              <option>Delayed</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Start Date:</label>
            <input required type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="win-input" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>End Date:</label>
            <input required type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="win-input" />
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Initial Progress: {formData.progress}%</label>
          <input type="range" min="0" max="100" value={formData.progress} onChange={e => setFormData({...formData, progress: e.target.value})} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Initial Status Update:</label>
          <textarea value={formData.initialUpdate} onChange={e => setFormData({...formData, initialUpdate: e.target.value})} className="win-input" placeholder="Brief update on project kickoff..." style={{ height: 60, resize: 'none', display: 'block' }} />
        </div>
        <div style={{ borderTop: '1px solid #808080', paddingTop: 8, display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
          <WinBtn onClick={onClose}>Cancel</WinBtn>
          <WinBtn onClick={() => {}}>
            <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Tahoma', fontSize: 11, padding: 0 }}>Create Project</button>
          </WinBtn>
        </div>
      </form>
    </WinDialog>
  );
};

const DocumentVaultView = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div className="win-window" style={{ background: '#d4d0c8', padding: 0 }}>
      <div style={{ 
        background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
        padding: '3px 6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <FileText size={12} color="white" />
          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Document Vault</span>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ padding: '4px 6px', borderBottom: '1px solid #808080', display: 'flex', gap: 4 }}>
        <WinBtn style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Plus size={10} /> Upload Document
        </WinBtn>
      </div>

      {/* Categories */}
      <div style={{ padding: '6px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, borderBottom: '1px solid #808080' }}>
        {['Blueprints', 'Contracts', 'Reports', 'Permits'].map((cat) => (
          <button key={cat} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            padding: '8px 4px',
            background: '#d4d0c8',
            border: '2px solid',
            borderColor: '#ffffff #404040 #404040 #ffffff',
            cursor: 'pointer',
            fontFamily: 'Tahoma',
            fontSize: 11
          }}>
            <Folder size={24} color="#000080" />
            <span>{cat}</span>
            <span style={{ fontSize: 9, color: '#808080' }}>12 files</span>
          </button>
        ))}
      </div>

      {/* File list */}
      <div style={{ padding: '0 6px 6px' }}>
        <div style={{ 
          padding: '3px 6px',
          fontSize: 10,
          fontWeight: 'bold',
          fontFamily: 'Tahoma',
          color: '#000080',
          marginBottom: 4
        }}>Recent Files</div>
        <table className="win-table">
          <thead>
            <tr>
              <th>Filename</th>
              <th>Type</th>
              <th>Date</th>
              <th>Size</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {MOCK_DOCUMENTS.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={14} color="#000080" />
                    <span style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{doc.name}</span>
                  </div>
                </td>
                <td><WinBadge text={doc.type} /></td>
                <td style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>{doc.date}</td>
                <td style={{ fontSize: 10, fontFamily: 'Tahoma' }}>{doc.size}</td>
                <td>
                  <WinBtn style={{ minWidth: 30, padding: '1px 6px' }}>
                    <Download size={10} />
                  </WinBtn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const MeetingSchedulerView = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div className="win-window" style={{ background: '#d4d0c8', padding: 0 }}>
      <div style={{ 
        background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
        padding: '3px 6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <CalendarDays size={12} color="white" />
          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Meeting Scheduler</span>
        </div>
      </div>

      <div style={{ padding: '4px 6px', borderBottom: '1px solid #808080', display: 'flex', gap: 4 }}>
        <WinBtn style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <CalendarDays size={10} /> Book New Meeting
        </WinBtn>
      </div>

      <div style={{ padding: 6, display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
        {/* Meetings list */}
        <div className="win-group" style={{ position: 'relative' }}>
          <span className="win-group-label">Upcoming Meetings</span>
          <div style={{ marginTop: 8 }}>
            <table className="win-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Time</th>
                  <th>Consultant</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MEETINGS.map((meeting) => (
                  <tr key={meeting.id}>
                    <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{meeting.date}</td>
                    <td style={{ fontWeight: 'bold', fontFamily: 'Tahoma', fontSize: 11 }}>{meeting.title}</td>
                    <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{meeting.time}</td>
                    <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{meeting.consultant}</td>
                    <td>
                      <WinBadge 
                        text={meeting.status}
                        color={meeting.status === 'Completed' ? '#d4ffd4' : meeting.status === 'Scheduled' ? '#d4d4ff' : '#ffd4d4'}
                      />
                    </td>
                    <td>
                      <WinBtn style={{ minWidth: 30, padding: '1px 6px' }}>
                        <Video size={10} />
                      </WinBtn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Consultants */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="win-group" style={{ position: 'relative' }}>
            <span className="win-group-label">Priority Consultation</span>
            <div style={{ marginTop: 8, fontSize: 11, fontFamily: 'Tahoma', color: '#404040', marginBottom: 8 }}>
              Senior consultants available for emergency consultation within 24 hours.
            </div>
            <WinBtn style={{ width: '100%' }}>Request Priority Call</WinBtn>
          </div>
          <div className="win-group" style={{ position: 'relative' }}>
            <span className="win-group-label">Available Consultants</span>
            <div style={{ marginTop: 8 }}>
              {[
                { name: 'Sarah Jenkins', role: 'Structural Expert', img: 'SJ' },
                { name: 'Michael Chen', role: 'Cost Consultant', img: 'MC' },
                { name: 'David Ross', role: 'Risk Analyst', img: 'DR' }
              ].map((c) => (
                <div key={c.name} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '3px 0',
                  borderBottom: '1px dotted #c0c0c0'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{
                      width: 24, height: 24,
                      background: '#000080',
                      color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontFamily: 'Tahoma', fontWeight: 'bold'
                    }}>{c.img}</div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 'bold', fontFamily: 'Tahoma' }}>{c.name}</div>
                      <div style={{ fontSize: 10, color: '#808080', fontFamily: 'Tahoma' }}>{c.role}</div>
                    </div>
                  </div>
                  <button style={{ 
                    background: 'none', border: 'none', 
                    color: '#000080', cursor: 'pointer', 
                    fontSize: 10, fontFamily: 'Tahoma',
                    textDecoration: 'underline'
                  }}>View Slots</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const AdminView = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div className="win-window" style={{ background: '#d4d0c8', padding: 0 }}>
      <div style={{ 
        background: 'linear-gradient(to right, #0a246a, #3a6ea5)',
        padding: '3px 6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Shield size={12} color="white" />
          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>System Administration</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <WinBtn style={{ fontSize: 10, padding: '1px 6px' }}>Settings</WinBtn>
          <WinBtn style={{ fontSize: 10, padding: '1px 6px' }}>Add User</WinBtn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: 6, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, borderBottom: '1px solid #808080' }}>
        <div className="win-sunken" style={{ padding: 8, background: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Users size={16} color="#000080" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#000080' }}>1,284</div>
              <div style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>Total Users</div>
            </div>
          </div>
          <div className="win-progress" style={{ marginTop: 6 }}><div className="win-progress-fill" style={{ width: '75%' }} /></div>
        </div>
        <div className="win-sunken" style={{ padding: 8, background: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={16} color="#800000" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#800000' }}>12</div>
              <div style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>Active Admins</div>
            </div>
          </div>
          <div className="win-progress" style={{ marginTop: 6 }}><div className="win-progress-fill" style={{ width: '40%' }} /></div>
        </div>
        <div className="win-sunken" style={{ padding: 8, background: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={16} color="#008000" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#008000' }}>99.9%</div>
              <div style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>System Uptime</div>
            </div>
          </div>
          <div className="win-progress" style={{ marginTop: 6 }}><div className="win-progress-fill" style={{ width: '99%' }} /></div>
        </div>
      </div>

      {/* User Management */}
      <div style={{ padding: '0 6px 6px' }}>
        <div style={{ 
          padding: '3px 6px', fontSize: 10, fontWeight: 'bold', fontFamily: 'Tahoma', 
          color: '#000080', marginBottom: 4
        }}>User Management</div>
        <table className="win-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Last Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {MOCK_USERS.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{
                      width: 20, height: 20,
                      background: '#000080', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontFamily: 'Tahoma', fontWeight: 'bold',
                      flexShrink: 0
                    }}>{user.name.split(' ').map(n => n[0]).join('')}</div>
                    <span style={{ fontWeight: 'bold', fontFamily: 'Tahoma', fontSize: 11 }}>{user.name}</span>
                  </div>
                </td>
                <td style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>{user.email}</td>
                <td>
                  <WinBadge 
                    text={user.role}
                    color={user.role === 'admin' ? '#ffd4a0' : user.role === 'employee' ? '#d4d4ff' : '#d4d0c8'}
                  />
                </td>
                <td style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>{user.lastActive}</td>
                <td>
                  <WinBtn style={{ minWidth: 30, padding: '1px 4px', fontSize: 10 }}>...</WinBtn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

// Simplified RiskMitigationModal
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

  if (!project) return null;

  return (
    <WinDialog isOpen={isOpen} onClose={() => { onClose(); setSelectedRiskId(null); }} title={`Risk Mitigation - ${project.name}`} icon={AlertTriangle} maxWidth={560}>
      {!selectedRiskId ? (
        <div>
          <div style={{ marginBottom: 8, fontSize: 11, fontFamily: 'Tahoma', fontWeight: 'bold', color: '#800000' }}>
            ⚠ Identified Risks ({project.risks.length})
          </div>
          <table className="win-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Steps</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {project.risks.map((risk) => (
                <tr key={risk.id}>
                  <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{risk.description}</td>
                  <td><WinBadge text={risk.category} /></td>
                  <td>
                    <WinBadge 
                      text={risk.severity}
                      color={risk.severity === 'Critical' ? '#ffd4d4' : risk.severity === 'High' ? '#ffd4a0' : '#d4d4ff'}
                    />
                  </td>
                  <td style={{ fontSize: 10, fontFamily: 'Tahoma' }}>{risk.mitigationSteps?.length || 0}</td>
                  <td>
                    <WinBtn onClick={() => setSelectedRiskId(risk.id)} style={{ padding: '1px 6px', fontSize: 10 }}>View</WinBtn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <button 
            onClick={() => setSelectedRiskId(null)}
            style={{ 
              background: 'none', border: 'none', cursor: 'pointer', 
              fontFamily: 'Tahoma', fontSize: 11, color: '#0000ff',
              textDecoration: 'underline', marginBottom: 8, display: 'block'
            }}
          >
            ← Back to Risks
          </button>
          {(() => {
            const risk = project.risks.find(r => r.id === selectedRiskId);
            if (!risk) return null;
            return (
              <div className="win-group" style={{ position: 'relative' }}>
                <span className="win-group-label">{risk.description}</span>
                <div style={{ marginTop: 8, fontSize: 11, fontFamily: 'Tahoma', color: '#404040', marginBottom: 8 }}>
                  Strategy: {risk.mitigation}
                </div>
                {risk.mitigationSteps && risk.mitigationSteps.length > 0 && (
                  <table className="win-table">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>Owner</th>
                        <th>Due</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {risk.mitigationSteps.map(step => (
                        <tr key={step.id}>
                          <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{step.description}</td>
                          <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{step.owner}</td>
                          <td style={{ fontFamily: 'Tahoma', fontSize: 10 }}>{new Date(step.dueDate).toLocaleDateString()}</td>
                          <td>
                            <WinBadge 
                              text={step.status}
                              color={step.status === 'Completed' ? '#d4ffd4' : step.status === 'In Progress' ? '#d4d4ff' : '#d4d0c8'}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            );
          })()}
        </div>
      )}
      <div style={{ borderTop: '1px solid #808080', paddingTop: 8, display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <WinBtn onClick={() => { onClose(); setSelectedRiskId(null); }}>Close</WinBtn>
      </div>
    </WinDialog>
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
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Good morning, Berkay. I've analyzed the Q3 risk profile. The 2 critical cases in Singapore require immediate attention to maintain the 94% health target." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);

  const handleSendChat = async (text?: string) => {
    const messageText = text || chatInput;
    if (!messageText.trim() || isChatTyping) return;
    const userMessage: ChatMessage = { role: 'user', content: messageText };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatTyping(true);
    try {
      const response = await getProjectAdvice([...chatMessages, userMessage]);
      setChatMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'model', content: "Error connecting to advisor. Please try again." }]);
    } finally {
      setIsChatTyping(false);
    }
  };

  const totalValue = projects.reduce((acc, p) => acc + p.budget, 0);
  const totalSpent = projects.reduce((acc, p) => acc + p.spent, 0);
  const avgProgress = projects.reduce((acc, p) => acc + p.timeline.progress, 0) / projects.length;
  
  const categoryData = [
    { name: 'Commercial', value: projects.filter(p => p.category === 'Commercial').length, color: '#000080' },
    { name: 'Residential', value: projects.filter(p => p.category === 'Residential').length, color: '#800000' },
    { name: 'Industrial', value: projects.filter(p => p.category === 'Industrial').length, color: '#008000' },
    { name: 'Infrastructure', value: projects.filter(p => p.category === 'Infrastructure').length, color: '#808000' },
  ].filter(c => c.value > 0);

  const filteredProjects = matrixFilter === 'All' 
    ? projects 
    : projects.filter(p => p.health === matrixFilter || p.category === matrixFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Executive Profile */}
      <div className="win-window" style={{ padding: 0 }}>
        <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Award size={12} color="white" />
          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Executive Dashboard — Berkay Baykal, Founder & CEO</span>
        </div>
        <div style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #808080' }}>
          <div className="win-sunken" style={{ width: 60, height: 60, overflow: 'hidden', flexShrink: 0 }}>
            <img src={profilePhoto} alt="Berkay Baykal" style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#000080' }}>Berkay Baykal</div>
            <div style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080', marginBottom: 4 }}>Founder &amp; Chief Executive Officer</div>
            <div style={{ display: 'flex', gap: 4 }}>
              <WinBtn onClick={() => onNavigate('advisor')} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <MessageSquare size={10} /> Strategic Chat
              </WinBtn>
              <WinBtn onClick={onUpdatePhoto} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Camera size={10} /> Update Photo
              </WinBtn>
            </div>
          </div>
          {/* KPI mini cards */}
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { label: 'Portfolio Health', value: '94%', note: 'Optimal' },
              { label: 'Budget Efficiency', value: '82%', note: 'Utilization' },
              { label: 'Strategic Alignment', value: '88%', note: 'On Track' }
            ].map(kpi => (
              <div key={kpi.label} className="win-sunken" style={{ padding: '4px 8px', background: '#fff', minWidth: 90, textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#000080' }}>{kpi.value}</div>
                <div style={{ fontSize: 9, fontFamily: 'Tahoma', color: '#808080' }}>{kpi.label}</div>
                <div style={{ fontSize: 9, fontFamily: 'Tahoma', color: '#008000', fontWeight: 'bold' }}>{kpi.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{ padding: 6, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, borderBottom: '1px solid #808080' }}>
          <StatCard title="Total Asset Value" value={`$${(totalValue / 1000000).toFixed(1)}M`} change="+15%" icon={DollarSign} trend="up" />
          <StatCard title="Capital Utilization" value={`${((totalSpent / totalValue) * 100).toFixed(1)}%`} change="+2.4%" icon={Activity} trend="up" />
          <StatCard title="Strategic Progress" value={`${avgProgress.toFixed(0)}%`} change="+4.2%" icon={Zap} trend="up" />
          <StatCard title="Active Risks" value={projects.reduce((acc, p) => acc + p.risks.length, 0).toString()} change="-12%" icon={AlertTriangle} trend="down" />
        </div>

        {/* Charts */}
        <div style={{ padding: 6, display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6, borderBottom: '1px solid #808080' }}>
          <div className="win-group" style={{ position: 'relative' }}>
            <span className="win-group-label">Portfolio Financial Performance</span>
            <div style={{ marginTop: 8, height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projects.map(p => ({ name: p.name.split(' ')[0], budget: p.budget / 1000000, spent: p.spent / 1000000 }))}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#c0c0c0" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontFamily: 'Tahoma', fill: '#000' }} />
                  <YAxis tick={{ fontSize: 9, fontFamily: 'Tahoma', fill: '#000' }} tickFormatter={(v) => `$${v}M`} />
                  <Tooltip contentStyle={{ fontSize: 10, fontFamily: 'Tahoma', background: '#d4d0c8', border: '2px solid', borderColor: '#ffffff #404040 #404040 #ffffff', borderRadius: 0 }} />
                  <Bar dataKey="budget" fill="#000080" name="Budget" />
                  <Bar dataKey="spent" fill="#800000" name="Spent" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="win-group" style={{ position: 'relative' }}>
            <span className="win-group-label">Sector Distribution</span>
            <div style={{ marginTop: 8, height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 10, fontFamily: 'Tahoma', background: '#d4d0c8', border: '2px solid', borderColor: '#ffffff #404040 #404040 #ffffff', borderRadius: 0 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 4 }}>
              {categoryData.map((c) => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 0', fontSize: 10, fontFamily: 'Tahoma' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 10, height: 10, background: c.color, flexShrink: 0 }} />
                    <span>{c.name}</span>
                  </div>
                  <span style={{ fontWeight: 'bold' }}>{((c.value / projects.length) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Matrix */}
        <div style={{ padding: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <div style={{ fontSize: 10, fontWeight: 'bold', fontFamily: 'Tahoma', color: '#000080' }}>Executive Project Matrix</div>
            <div style={{ display: 'flex', gap: 2 }}>
              {['All', 'On Track', 'At Risk', 'Delayed'].map(f => (
                <WinBtn 
                  key={f} 
                  onClick={() => setMatrixFilter(f)} 
                  style={{ 
                    padding: '1px 6px', fontSize: 10, minWidth: 40,
                    background: matrixFilter === f ? '#000080' : '#d4d0c8',
                    color: matrixFilter === f ? '#ffffff' : '#000000'
                  }}
                >
                  {f}
                </WinBtn>
              ))}
            </div>
          </div>
          <table className="win-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Category</th>
                <th>Financials</th>
                <th>Progress</th>
                <th>Health</th>
                <th>Risks</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map(project => (
                <tr key={project.id}>
                  <td style={{ fontWeight: 'bold', fontFamily: 'Tahoma', fontSize: 11 }}>{project.name}</td>
                  <td><WinBadge text={project.category} /></td>
                  <td style={{ fontSize: 10, fontFamily: 'Tahoma' }}>${(project.spent / 1000000).toFixed(1)}M / ${(project.budget / 1000000).toFixed(1)}M</td>
                  <td style={{ minWidth: 80 }}><WinProgress value={project.timeline.progress} /></td>
                  <td>
                    <WinBadge 
                      text={project.health}
                      color={project.health === 'On Track' ? '#d4ffd4' : project.health === 'At Risk' ? '#ffd4a0' : '#ffd4d4'}
                    />
                  </td>
                  <td>
                    <button 
                      onClick={() => setShowRiskDetail(project.id)}
                      style={{ 
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: project.risks.length > 0 ? '#800000' : '#008000',
                        fontFamily: 'Tahoma', fontSize: 10, textDecoration: 'underline'
                      }}
                    >
                      {project.risks.length} Active
                    </button>
                  </td>
                  <td>
                    <WinBtn onClick={() => onNavigate('portfolio', project.id)} style={{ padding: '1px 6px', fontSize: 10 }}>→</WinBtn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Chat panel */}
      <div className="win-window" style={{ padding: 0 }}>
        <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Bot size={12} color="white" />
          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Strategic Advisor — AI-Powered Intelligence</span>
          <div style={{ marginLeft: 8, width: 8, height: 8, background: '#00ff00', display: 'inline-block' }} />
          <span style={{ fontSize: 9, color: '#90ff90', fontFamily: 'Tahoma' }}>Online</span>
        </div>
        <div style={{ padding: 6 }}>
          <div className="win-sunken" style={{ 
            background: '#fff', 
            height: 150, 
            overflowY: 'auto', 
            padding: '4px 6px',
            marginBottom: 6,
            fontSize: 11,
            fontFamily: 'Tahoma'
          }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ 
                marginBottom: 4,
                padding: '3px 6px',
                background: msg.role === 'model' ? '#d4d0f8' : '#d4f8d4',
                border: '1px solid',
                borderColor: msg.role === 'model' ? '#8080c0' : '#80c080'
              }}>
                <strong style={{ fontSize: 10, color: msg.role === 'model' ? '#000080' : '#006400' }}>
                  {msg.role === 'model' ? '[Advisor]' : '[You]'}
                </strong>{' '}
                {msg.content}
              </div>
            ))}
            {isChatTyping && (
              <div style={{ color: '#808080', fontStyle: 'italic', fontSize: 10, fontFamily: 'Tahoma' }}>Advisor is typing...</div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 4, marginBottom: 4, flexWrap: 'wrap' }}>
            {['Analyse Q3 Risk Profile', 'Generate Budget Forecast', 'Resource Optimization'].map((suggestion) => (
              <WinBtn key={suggestion} onClick={() => handleSendChat(suggestion)} style={{ fontSize: 9, padding: '1px 6px', minWidth: 'auto' }}>
                {suggestion}
              </WinBtn>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              placeholder="Ask Strategic Advisor..."
              className="win-input"
              style={{ flex: 1 }}
              disabled={isChatTyping}
            />
            <WinBtn onClick={() => handleSendChat()} disabled={isChatTyping} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Send size={10} /> Send
            </WinBtn>
          </div>
        </div>
      </div>

      <RiskMitigationModal 
        isOpen={!!showRiskDetail}
        onClose={() => setShowRiskDetail(null)}
        project={projects.find(p => p.id === showRiskDetail) || null}
        onUpdateProject={onUpdateProject}
      />
    </div>
  );
};

// ============================================================
// Main App
// ============================================================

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
      setTimeout(() => {
        const element = document.getElementById(`project-row-${projectId}`);
        if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        const updatedProject = { ...p, statusUpdates: [...(p.statusUpdates || []), newUpdate] };
        if (selectedProjectForDetail?.id === projectId) setSelectedProjectForDetail(updatedProject);
        return updatedProject;
      }
      return p;
    }));
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Sidebar navigation items per role
  const navItems: Record<UserRole, { id: string, label: string, icon: any }[]> = {
    customer: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'advisor', label: 'AI Advisor', icon: MessageSquare },
      { id: 'vault', label: 'Document Vault', icon: FileText },
      { id: 'scheduler', label: 'Scheduler', icon: CalendarDays },
    ],
    employee: [
      { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
      { id: 'advisor', label: 'AI Advisor', icon: MessageSquare },
      { id: 'risks', label: 'Risk Matrix', icon: AlertTriangle },
      { id: 'estimator', label: 'Cost Estimator', icon: Calculator },
    ],
    admin: [
      { id: 'admin', label: 'Admin Panel', icon: Shield },
      { id: 'admin-users', label: 'Users', icon: Users },
      { id: 'admin-system', label: 'System', icon: Settings },
    ],
    executive: [
      { id: 'executive', label: 'Master View', icon: Award },
      { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
      { id: 'strategic', label: 'Strategic', icon: TrendingUp },
    ],
  };

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      background: '#d4d0c8', 
      fontFamily: 'Tahoma, MS Sans Serif, Arial, sans-serif',
      fontSize: 11,
      overflow: 'hidden',
      flexDirection: 'column'
    }}>
      {/* Top menu bar - Win2K style */}
      <div style={{
        background: 'linear-gradient(to bottom, #3a6ea5, #1a3ea5)',
        height: 28,
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        gap: 4,
        flexShrink: 0,
        borderBottom: '2px solid #0a246a'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 12 }}>
          <div style={{ width: 18, height: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={12} color="#000080" />
          </div>
          <span style={{ fontSize: 12, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Accurise Consulting</span>
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 18, background: '#6080b0', marginRight: 4 }} />

        {/* Project name */}
        <span style={{ fontSize: 10, color: '#c0d8f0', fontFamily: 'Tahoma' }}>
          {MOCK_PROJECT.name}
        </span>

        {/* Flex spacer */}
        <div style={{ flex: 1 }} />

        {/* Role switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <span style={{ fontSize: 10, color: '#c0d8f0', marginRight: 4, fontFamily: 'Tahoma' }}>Role:</span>
          {(['customer', 'employee', 'executive', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => {
                setRole(r);
                setActiveTab(r === 'customer' ? 'overview' : r === 'employee' ? 'portfolio' : r === 'executive' ? 'executive' : 'admin');
              }}
              style={{
                padding: '1px 6px',
                fontSize: 10,
                fontFamily: 'Tahoma',
                background: role === r ? '#ffffff' : '#5080b0',
                color: role === r ? '#000080' : '#ffffff',
                border: '1px solid',
                borderColor: role === r ? '#404040 #ffffff #ffffff #404040' : '#6090c0 #2040a0 #2040a0 #6090c0',
                cursor: 'pointer',
                fontWeight: role === r ? 'bold' : 'normal'
              }}
            >
              {r}
            </button>
          ))}
        </div>

        {/* User info */}
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: 4,
          marginLeft: 8, paddingLeft: 8,
          borderLeft: '1px solid #6080b0'
        }}>
          <div style={{ 
            width: 20, height: 20, 
            background: '#ffffff', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 'bold', color: '#000080',
            overflow: 'hidden'
          }}>
            {role === 'executive' ? (
              <img src={profilePhoto} alt="BB" style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
            ) : 'AK'}
          </div>
          <span style={{ fontSize: 10, color: 'white', fontFamily: 'Tahoma' }}>
            {role === 'executive' ? 'Berkay Baykal' : 'Archana K.'}
          </span>
        </div>
      </div>

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <div style={{ 
            width: 180, 
            background: '#d4d0c8',
            borderRight: '2px solid #808080',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
            overflow: 'hidden'
          }}>
            {/* Sidebar header */}
            <div style={{
              background: '#808080',
              padding: '2px 6px',
              fontSize: 10,
              fontWeight: 'bold',
              color: 'white',
              fontFamily: 'Tahoma',
              userSelect: 'none'
            }}>
              Navigation
            </div>
            
            {/* Nav items */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
              {navItems[role].map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 8px',
                      background: isActive ? '#0a246a' : 'transparent',
                      color: isActive ? 'white' : '#000000',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'Tahoma',
                      fontSize: 11,
                      fontWeight: isActive ? 'bold' : 'normal'
                    }}
                  >
                    <Icon size={14} color={isActive ? 'white' : '#000080'} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* System info panel */}
            <div style={{ borderTop: '1px solid #808080', padding: 8 }}>
              <div className="win-sunken" style={{ background: '#fff', padding: '4px 6px', fontSize: 10, fontFamily: 'Tahoma' }}>
                <div style={{ fontWeight: 'bold', color: '#000080', marginBottom: 4 }}>Pro Version</div>
                <div style={{ color: '#808080', marginBottom: 6, lineHeight: 1.4 }}>Advanced visualization &amp; multi-project tracking.</div>
                <WinBtn style={{ width: '100%', fontSize: 10 }}>Upgrade Now</WinBtn>
              </div>
            </div>
          </div>
        )}

        {/* Content area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Toolbar / Header bar */}
          <div style={{
            background: '#d4d0c8',
            borderBottom: '2px solid #808080',
            padding: '3px 6px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0
          }}>
            {/* Sidebar toggle */}
            <WinBtn onClick={() => setSidebarOpen(!sidebarOpen)} style={{ minWidth: 30, padding: '1px 4px' }}>
              {sidebarOpen ? '◀' : '▶'}
            </WinBtn>

            <div style={{ width: 1, height: 18, background: '#808080' }} />

            {/* Breadcrumb */}
            <div className="win-sunken" style={{ 
              background: '#fff', padding: '2px 8px', 
              flex: 1, maxWidth: 400,
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, fontFamily: 'Tahoma'
            }}>
              <HardDrive size={10} color="#000080" />
              <span style={{ color: '#000080' }}>Accurise</span>
              <span style={{ color: '#808080' }}>\</span>
              <span style={{ color: '#000080', fontWeight: 'bold' }}>{activeTab}</span>
            </div>

            <div style={{ width: 1, height: 18, background: '#808080' }} />

            {/* Project info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontFamily: 'Tahoma' }}>
              <span style={{ color: '#808080' }}>Project:</span>
              <span style={{ fontWeight: 'bold', color: '#000080' }}>{MOCK_PROJECT.name}</span>
              <span style={{ color: '#808080', fontSize: 10 }}>|</span>
              <Clock size={10} color="#808080" />
              <span style={{ color: '#808080', fontSize: 10 }}>Last updated 2h ago</span>
            </div>
          </div>

          {/* Scrollable page content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
            {activeTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  <StatCard title="Total Budget" value="$12.5M" change="+2.4%" icon={DollarSign} trend="up" />
                  <StatCard title="Actual Spent" value="$8.45M" change="-1.2%" icon={TrendingUp} trend="down" />
                  <StatCard title="Progress" value="68%" change="+5.0%" icon={BarChart3} trend="up" />
                  <StatCard title="Active Risks" value="4" change="0" icon={AlertTriangle} trend="up" />
                </div>

                {/* Charts */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6 }}>
                  <div className="win-window" style={{ padding: 0 }}>
                    <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <BarChart3 size={12} color="white" />
                        <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Budget vs Actual</span>
                      </div>
                      <select className="win-select" style={{ fontSize: 10, padding: '0 2px', height: 16 }}>
                        <option>Last 6 Months</option>
                        <option>Year to Date</option>
                      </select>
                    </div>
                    <div style={{ padding: 6, height: 220 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={COST_DATA}>
                          <defs>
                            <linearGradient id="colorBudget2k" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#000080" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#000080" stopOpacity={0.05}/>
                            </linearGradient>
                            <linearGradient id="colorActual2k" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#800000" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#800000" stopOpacity={0.05}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="2 2" stroke="#c0c0c0" />
                          <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: 'Tahoma', fill: '#000' }} axisLine={false} tickLine={false} dy={4} />
                          <YAxis tick={{ fontSize: 9, fontFamily: 'Tahoma', fill: '#000' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                          <Tooltip contentStyle={{ fontSize: 10, fontFamily: 'Tahoma', background: '#d4d0c8', border: '2px solid', borderColor: '#ffffff #404040 #404040 #ffffff', borderRadius: 0 }} />
                          <Area type="monotone" dataKey="budget" stroke="#000080" strokeWidth={2} fillOpacity={1} fill="url(#colorBudget2k)" name="Budget" />
                          <Area type="monotone" dataKey="actual" stroke="#800000" strokeWidth={2} fillOpacity={1} fill="url(#colorActual2k)" name="Actual" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Legend */}
                    <div style={{ padding: '0 6px 4px', display: 'flex', gap: 12, fontSize: 10, fontFamily: 'Tahoma' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 16, height: 2, background: '#000080' }} />
                        <span>Budget</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 16, height: 2, background: '#800000' }} />
                        <span>Actual</span>
                      </div>
                    </div>
                  </div>

                  {/* Risk Distribution */}
                  <div className="win-window" style={{ padding: 0 }}>
                    <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <AlertTriangle size={12} color="white" />
                      <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Risk Distribution</span>
                    </div>
                    <div style={{ padding: 6 }}>
                      <div style={{ height: 160 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={RISK_DISTRIBUTION} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value">
                              {RISK_DISTRIBUTION.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ fontSize: 10, fontFamily: 'Tahoma', background: '#d4d0c8', border: '2px solid', borderColor: '#ffffff #404040 #404040 #ffffff', borderRadius: 0 }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div style={{ marginTop: 4 }}>
                        {RISK_DISTRIBUTION.map((item) => (
                          <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 0', fontSize: 10, fontFamily: 'Tahoma' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <div style={{ width: 10, height: 10, background: item.color, flexShrink: 0 }} />
                              <span>{item.name}</span>
                            </div>
                            <span style={{ fontWeight: 'bold' }}>{item.value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <WinPanel title="Project Timeline" icon={Calendar}>
                  <div style={{ marginBottom: 8 }}>
                    <WinProgress value={MOCK_PROJECT.timeline.progress} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'Tahoma' }}>
                    <div>
                      <div style={{ color: '#808080' }}>Start Date</div>
                      <div style={{ fontWeight: 'bold' }}>{MOCK_PROJECT.timeline.start}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#808080' }}>Current Progress</div>
                      <div style={{ fontWeight: 'bold', color: '#000080' }}>{MOCK_PROJECT.timeline.progress}%</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#808080' }}>Target Finish</div>
                      <div style={{ fontWeight: 'bold' }}>{MOCK_PROJECT.timeline.end}</div>
                    </div>
                  </div>
                </WinPanel>
              </div>
            )}

            {activeTab === 'advisor' && (
              <div className="win-window" style={{ padding: 0, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
                <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MessageSquare size={12} color="white" />
                    <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Accurise AI Advisor</span>
                    <div style={{ width: 8, height: 8, background: '#00ff00', display: 'inline-block', marginLeft: 4 }} />
                    <span style={{ fontSize: 9, color: '#90ff90', fontFamily: 'Tahoma' }}>Online</span>
                  </div>
                  <WinBtn style={{ fontSize: 10, padding: '0 4px', minWidth: 30 }}>+</WinBtn>
                </div>

                {/* Messages */}
                <div className="win-sunken" style={{ 
                  flex: 1, 
                  overflowY: 'auto', 
                  background: '#ffffff',
                  padding: '6px 8px',
                  fontFamily: 'Tahoma',
                  fontSize: 11
                }}>
                  {messages.map((msg, i) => (
                    <div 
                      key={i}
                      style={{ 
                        marginBottom: 6,
                        padding: '4px 8px',
                        background: msg.role === 'model' ? '#d4d0f8' : '#d4f8d4',
                        border: '1px solid',
                        borderColor: msg.role === 'model' ? '#8080c0 #c0c0f0 #c0c0f0 #8080c0' : '#80c080 #c0f0c0 #c0f0c0 #80c080',
                        maxWidth: '80%',
                        marginLeft: msg.role === 'user' ? 'auto' : '0'
                      }}
                    >
                      <div style={{ fontSize: 10, fontWeight: 'bold', color: msg.role === 'model' ? '#000080' : '#006400', marginBottom: 2 }}>
                        {msg.role === 'model' ? '🤖 Advisor' : '👤 You'}
                      </div>
                      <div className="prose prose-sm" style={{ color: '#000' }}>
                        <Markdown>{msg.content}</Markdown>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div style={{ display: 'flex', gap: 4, padding: '4px 8px', color: '#808080', fontFamily: 'Tahoma', fontSize: 10 }}>
                      <span>Advisor is typing</span>
                      <span>•••</span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input */}
                <div style={{ padding: '4px 6px', background: '#d4d0c8', borderTop: '1px solid #808080', flexShrink: 0 }}>
                  <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 4 }}>
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about project risks, budget optimization, or planning..."
                      className="win-input"
                      style={{ flex: 1 }}
                    />
                    <WinBtn disabled={!input.trim() || isTyping} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2, fontFamily: 'Tahoma', fontSize: 11, padding: 0 }}>
                        <Send size={10} /> Send
                      </button>
                    </WinBtn>
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'estimator' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="win-window" style={{ padding: 0 }}>
                  <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calculator size={12} color="white" />
                    <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Cost Estimator</span>
                  </div>
                  <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
                    {/* Left: inputs */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="win-group" style={{ position: 'relative' }}>
                        <span className="win-group-label">Project Parameters</span>
                        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Project Type:</label>
                            <select className="win-select" style={{ width: '100%' }}>
                              <option>Residential High-Rise</option>
                              <option>Commercial Office</option>
                              <option>Industrial Warehouse</option>
                              <option>Infrastructure/Roads</option>
                            </select>
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 2 }}>Total Area (sq. ft.):</label>
                            <input type="number" defaultValue={150000} className="win-input" />
                          </div>
                        </div>
                        <div style={{ marginTop: 8 }}>
                          <label style={{ fontSize: 11, fontFamily: 'Tahoma' }}>Quality Grade:</label>
                          <input type="range" style={{ width: '100%', marginTop: 4 }} />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, fontFamily: 'Tahoma', color: '#808080' }}>
                            <span>Economy</span>
                            <span>Standard</span>
                            <span>Premium</span>
                            <span>Luxury</span>
                          </div>
                        </div>
                      </div>
                      <div className="win-group" style={{ position: 'relative' }}>
                        <span className="win-group-label">Additional Factors</span>
                        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                          {[
                            "Seismic Reinforcement",
                            "Smart Building Systems",
                            "LEED Gold Certification",
                            "Underground Parking",
                            "Mixed-Use Retail",
                            "Rooftop Amenities"
                          ].map((feature, i) => (
                            <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: 'Tahoma', cursor: 'pointer', padding: '2px 0' }}>
                              <input type="checkbox" style={{ cursor: 'pointer' }} />
                              {feature}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: estimate result */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="win-window" style={{ padding: 0 }}>
                        <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <DollarSign size={12} color="white" />
                          <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Estimated Total</span>
                        </div>
                        <div style={{ padding: 12 }}>
                          <div style={{ fontSize: 28, fontWeight: 'bold', color: '#000080', fontFamily: 'Tahoma', marginBottom: 2 }}>$14.2M</div>
                          <div style={{ fontSize: 10, color: '#808080', fontFamily: 'Tahoma', marginBottom: 12 }}>+/- 15% Accuracy Range</div>
                          <div style={{ borderTop: '1px solid #808080', paddingTop: 8 }}>
                            {[
                              { label: 'Base Construction', val: '$11.8M' },
                              { label: 'Soft Costs (Fees/Permits)', val: '$1.4M' },
                              { label: 'Contingency (8%)', val: '$1.0M' }
                            ].map(row => (
                              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'Tahoma', marginBottom: 4 }}>
                                <span style={{ color: '#808080' }}>{row.label}</span>
                                <span style={{ fontWeight: 'bold' }}>{row.val}</span>
                              </div>
                            ))}
                          </div>
                          <div style={{ marginTop: 8 }}>
                            <WinBtn style={{ width: '100%' }}>Generate PDF Report</WinBtn>
                          </div>
                        </div>
                      </div>
                      <div className="win-group" style={{ position: 'relative' }}>
                        <span className="win-group-label">Market Insights</span>
                        <div style={{ marginTop: 8, fontSize: 11, fontFamily: 'Tahoma' }}>
                          <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                            <TrendingUp size={14} color="#800000" style={{ flexShrink: 0, marginTop: 1 }} />
                            <div><strong>Price Alert:</strong> Concrete prices in your region have risen 4% this quarter.</div>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Calendar size={14} color="#000080" style={{ flexShrink: 0, marginTop: 1 }} />
                            <div><strong>Timeline:</strong> Average permit processing time is currently 14 weeks.</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'risks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="win-window" style={{ padding: 0 }}>
                  <div style={{ background: 'linear-gradient(to right, #0a246a, #3a6ea5)', padding: '3px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <AlertTriangle size={12} color="white" />
                      <span style={{ fontSize: 11, fontWeight: 'bold', color: 'white', fontFamily: 'Tahoma' }}>Risk Matrix</span>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <WinBtn style={{ fontSize: 10, padding: '1px 6px' }}>Export CSV</WinBtn>
                      <WinBtn style={{ fontSize: 10, padding: '1px 6px' }}>Add New Risk</WinBtn>
                    </div>
                  </div>
                  <div style={{ padding: 6, display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 8 }}>
                    <div>
                      <table className="win-table">
                        <thead>
                          <tr>
                            <th>Project</th>
                            <th>Risk Description</th>
                            <th>Category</th>
                            <th>Impact</th>
                            <th>Probability</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {projects.flatMap(project => project.risks.map(risk => ({ ...risk, projectName: project.name, projectId: project.id }))).map((risk) => (
                            <tr key={`${risk.projectId}-${risk.id}`}>
                              <td style={{ fontSize: 10, fontFamily: 'Tahoma', color: '#808080' }}>{risk.projectName}</td>
                              <td style={{ fontFamily: 'Tahoma', fontSize: 11 }}>{risk.description}</td>
                              <td><WinBadge text={risk.category} /></td>
                              <td>
                                <div style={{ 
                                  width: 10, height: 10,
                                  background: risk.impact === 'High' ? '#800000' : risk.impact === 'Medium' ? '#808000' : '#008000'
                                }} />
                              </td>
                              <td>
                                <div style={{ 
                                  width: 10, height: 10,
                                  background: risk.probability === 'High' ? '#800000' : risk.probability === 'Medium' ? '#808000' : '#008000'
                                }} />
                              </td>
                              <td>
                                <button 
                                  onClick={() => setMitigatingProjectId(risk.projectId)}
                                  style={{ 
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    color: '#0000ff', fontFamily: 'Tahoma', fontSize: 10,
                                    textDecoration: 'underline'
                                  }}
                                >
                                  Mitigate
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="win-group" style={{ position: 'relative' }}>
                        <span className="win-group-label">Heat Map</span>
                        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
                          {[...Array(9)].map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            let color = '#c0e0c0';
                            if (row === 0 && col === 2) color = '#800000';
                            else if ((row === 0 && col === 1) || (row === 1 && col === 2)) color = '#c04040';
                            else if ((row === 1 && col === 1) || (row === 0 && col === 0) || (row === 2 && col === 2)) color = '#808000';
                            else color = '#408040';
                            return (
                              <div key={i} style={{ 
                                height: 30,
                                background: color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontSize: 10, fontWeight: 'bold', fontFamily: 'Tahoma',
                                border: '1px solid rgba(0,0,0,0.2)'
                              }}>
                                {(row === 0 && col === 2) ? '2' : (row === 1 && col === 2) ? '1' : (row === 2 && col === 0) ? '1' : ''}
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, fontFamily: 'Tahoma', color: '#808080', marginTop: 4 }}>
                          <span>Low Impact</span>
                          <span>High Impact</span>
                        </div>
                      </div>
                      <div style={{ 
                        padding: 8, 
                        background: '#fff0d0',
                        border: '1px solid #c0a000',
                        fontSize: 11, fontFamily: 'Tahoma'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 'bold', color: '#800000', marginBottom: 4 }}>
                          <AlertTriangle size={14} /> Critical Alert
                        </div>
                        <div style={{ color: '#604000', lineHeight: 1.5 }}>
                          Two high-impact risks identified in the last 48 hours. Immediate mitigation planning recommended.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'portfolio' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selectedProjectId && previousTab === 'executive' && (
                  <button 
                    onClick={handleBackToExecutive}
                    style={{ 
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#0000ff', fontFamily: 'Tahoma', fontSize: 11,
                      textDecoration: 'underline', textAlign: 'left', marginBottom: 4
                    }}
                  >
                    ← Back to Executive Dashboard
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
          </div>
        </div>
      </div>

      {/* Windows 2000 Taskbar at bottom */}
      <div style={{ 
        background: 'linear-gradient(to bottom, #3060b0, #1840a0)',
        height: 30,
        display: 'flex',
        alignItems: 'center',
        padding: '0 4px',
        gap: 4,
        flexShrink: 0,
        borderTop: '2px solid #5080c0'
      }}>
        {/* Start button */}
        <button style={{
          background: 'linear-gradient(to bottom, #4a8a4a, #2a6a2a)',
          color: 'white',
          border: '2px solid',
          borderColor: '#80c080 #206020 #206020 #80c080',
          padding: '2px 10px',
          fontFamily: 'Tahoma',
          fontSize: 11,
          fontWeight: 'bold',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          height: 22
        }}>
          <div style={{ width: 12, height: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Monitor size={9} color="#000080" />
          </div>
          Start
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: '#5080c0', marginRight: 4 }} />

        {/* Active window buttons */}
        {navItems[role].map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                background: isActive ? 'linear-gradient(to bottom, #2050a0, #3070c0)' : 'linear-gradient(to bottom, #5080c0, #3060a0)',
                color: 'white',
                border: '1px solid',
                borderColor: isActive ? '#8090c0 #2040a0 #2040a0 #8090c0' : '#7090d0 #2050a0 #2050a0 #7090d0',
                padding: '2px 10px',
                fontFamily: 'Tahoma',
                fontSize: 10,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                height: 22,
                minWidth: 80,
                boxShadow: isActive ? 'inset 1px 1px 0 rgba(0,0,0,0.3)' : 'none'
              }}
            >
              <Icon size={10} color="white" />
              {item.label}
            </button>
          );
        })}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* System tray */}
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(0,0,0,0.2)',
          padding: '2px 8px',
          borderLeft: '1px solid #5080c0',
          fontSize: 10, fontFamily: 'Tahoma', color: '#c0d8f0'
        }}>
          <Cpu size={10} color="#90b0e0" />
          <span>Accurise v2.0</span>
          <span>|</span>
          <Clock size={10} color="#90b0e0" />
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Modals */}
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

      {mitigatingProjectId && (
        <RiskMitigationModal
          isOpen={!!mitigatingProjectId}
          onClose={() => setMitigatingProjectId(null)}
          project={projects.find(p => p.id === mitigatingProjectId) || null}
          onUpdateProject={(updatedProject) => {
            setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
          }}
        />
      )}
    </div>
  );
}
