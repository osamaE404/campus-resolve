'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  api,
  type Ticket,
  type TicketComment,
  type Contractor,
  type DashboardStats,
  type TemplateItem,
  type ClassItem,
  type EndorseResult,
} from '@/lib/services/api';
import {
  getPriorityColor, getPriorityDot, getPriorityLabel, getStatusColor,
  formatTimeAgo, formatSlaRemaining, KAU_ROOMS, truncate,
  getTicketTypeLabel, getTicketTypeColor, TICKET_TYPES,
} from '@/lib/utils/helpers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Label } from '@/components/ui/label';
import {
  AlertTriangle, Bell, Building2, CheckCircle, ChevronLeft, Clock,
  Flame, Home, LayoutDashboard, LogOut, Mail, MapPin, MessageSquare,
  Plus, RefreshCw, Search, Send, Shield, Siren, User, Users,
  Wrench, X, Camera, FileText, Zap, Droplets, Thermometer,
  ArrowUp, AlertCircle, Eye, Keyboard, Loader2, CheckCircle2,
  Monitor, Sparkles, BookmarkPlus, BookOpen, Repeat, ThumbsUp,
  Lightbulb, Filter,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── TYPES ──────────────────────────────────────────────
type AppView = 'login' | 'professor' | 'admin';
type ProfessorTab = 'submit' | 'quick-report' | 'my-classes' | 'my-tickets' | 'ticket-detail';
type AdminTab = 'dashboard' | 'tickets' | 'ticket-detail' | 'contractors';

// ─── CATEGORY ICONS MAP ─────────────────────────────────
const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  maintenance: Wrench,
  it_support: Monitor,
  safety: Shield,
  cleaning: Sparkles,
};

// ─── MAIN APP ───────────────────────────────────────────
export default function ClassResolveApp() {
  const { user, isAuthenticated, login, logout, checkAuth } = useAuthStore();
  const [isSeeded, setIsSeeded] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const appView = useMemo<AppView>(() => {
    if (isAuthenticated && user) {
      return user.role === 'admin' ? 'admin' : 'professor';
    }
    return 'login';
  }, [isAuthenticated, user]);

  const handleSeed = async () => {
    setSeedLoading(true);
    try {
      await api.seedDatabase();
      setIsSeeded(true);
      toast.success('Database seeded with demo data!');
    } catch {
      toast.error('Failed to seed database');
    }
    setSeedLoading(false);
  };

  if (appView === 'login') {
    return <LoginPage onSeed={handleSeed} seedLoading={seedLoading} isSeeded={isSeeded} />;
  }
  if (appView === 'professor' && user) {
    return <ProfessorView user={user} onLogout={logout} />;
  }
  if (appView === 'admin' && user) {
    return <AdminView user={user} onLogout={logout} />;
  }
  return null;
}

// ─── LOGIN PAGE ─────────────────────────────────────────
function LoginPage({ onSeed, seedLoading, isSeeded }: { onSeed: () => void; seedLoading: boolean; isSeeded: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('demo');
  const [loading, setLoading] = useState(false);
  const [demoUsers, setDemoUsers] = useState<Array<{ email: string; name: string; role: string }>>([]);
  const { login } = useAuthStore();

  useEffect(() => {
    api.getDemoUsers().then(data => setDemoUsers(data.demoUsers)).catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await login(email, password);
    if (!success) {
      toast.error('Login failed. Please check your credentials.');
    }
    setLoading(false);
  };

  const quickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setLoading(true);
    const success = await login(demoEmail, 'demo');
    if (!success) {
      toast.error('Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #006633 0%, #004d26 50%, #003319 100%)' }}>
      <header className="p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
          <Building2 className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">King Abdulaziz University</h1>
          <p className="text-sm text-white/70">Faculty of Computing & Information Technology</p>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8">
          <div className="hidden md:flex flex-col justify-center text-white space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur text-sm">
                <Siren className="w-4 h-4" />
                <span>Academic Incident Triage System</span>
              </div>
              <h2 className="text-4xl font-bold leading-tight">
                Class<span className="text-amber-300">Resolve</span>
              </h2>
              <p className="text-lg text-white/80 leading-relaxed">
                Report classroom faults instantly. Get them triaged automatically. Track resolution in real-time.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Flame className="w-4 h-4 text-red-300" />
                </div>
                <div>
                  <p className="font-semibold">Priority 1 — Immediate</p>
                  <p className="text-sm text-white/60">Life-safety hazards auto-triaged and escalated within seconds</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <p className="font-semibold">Priority 2 — Urgent</p>
                  <p className="text-sm text-white/60">Teaching-affecting issues dispatched to contractors quickly</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <p className="font-semibold">Priority 3 — Routine</p>
                  <p className="text-sm text-white/60">General maintenance tracked and resolved on schedule</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-white/50 text-xs pt-4">
              <Shield className="w-3.5 h-3.5" />
              <span>CPIT-455 Software Engineering II — HIMMA Curriculum</span>
            </div>
          </div>

          <Card className="backdrop-blur bg-white/95 dark:bg-gray-900/95 border-0 shadow-2xl">
            <CardHeader className="space-y-1 pb-4">
              <div className="md:hidden flex items-center gap-2 mb-2">
                <Building2 className="w-5 h-5 text-[var(--kau-green)]" />
                <span className="font-bold text-[var(--kau-green)]">KAU</span>
              </div>
              <CardTitle className="text-2xl">Sign In</CardTitle>
              <CardDescription>
                Authenticate with your university account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    placeholder="your.name@kau.edu.sa"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password</label>
                  <Input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">Demo mode: any password works for demo users</p>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" aria-hidden="true" />
                  ) : (
                    <LogOut className="w-4 h-4 mr-2 rotate-180" aria-hidden="true" />
                  )}
                  Sign In with Entra ID (Stub)
                </Button>
              </form>

              <div className="mt-6">
                <Separator className="mb-4" />
                <p className="text-sm font-medium mb-3">Quick Login (Demo)</p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {demoUsers.filter(u => u.role !== 'contractor').map(du => (
                    <button
                      key={du.email}
                      onClick={() => quickLogin(du.email)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors text-left"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        du.role === 'admin' ? 'bg-purple-500' : 'bg-[var(--kau-green)]'
                      }`}>
                        {du.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{du.name}</p>
                        <p className="text-xs text-muted-foreground">{du.email}</p>
                      </div>
                      <Badge variant={du.role === 'admin' ? 'default' : 'secondary'} className="text-xs">
                        {du.role === 'admin' ? 'Admin' : 'Reporter'}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>

              {!isSeeded && (
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={onSeed}
                  disabled={seedLoading}
                >
                  {seedLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" aria-hidden="true" /> : <Database className="w-4 h-4 mr-2" aria-hidden="true" />}
                  Seed Demo Data
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── PROFESSOR VIEW ─────────────────────────────────────
function ProfessorView({ user, onLogout }: { user: { id: string; name: string; email: string; role: string }; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<ProfessorTab>('submit');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setTicketsError(null);
    try {
      const data = await api.getTickets();
      setTickets(data.tickets);
    } catch {
      setTicketsError('Failed to load tickets. Check your connection and try again.');
    }
    setLoading(false);
  }, []);

  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    if (!initialized) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchTickets();
      setInitialized(true);
    }
  }, [initialized, fetchTickets]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        setActiveTab('submit');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTicketClick = async (ticket: Ticket) => {
    try {
      const data = await api.getTicket(ticket.id);
      setSelectedTicket(data.ticket);
      setActiveTab('ticket-detail');
    } catch {
      toast.error('Failed to load ticket details');
    }
  };

  const openTickets = tickets.filter(t => t.status !== 'resolved');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-50 bg-[var(--kau-green)] text-white shadow-lg" role="banner">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5" aria-hidden="true" />
            <span className="font-bold text-lg">ClassResolve</span>
            <Badge className="bg-white/20 text-white border-0 text-xs">KAU</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm hidden sm:block">Welcome, {user.name}</span>
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/20" onClick={onLogout} aria-label="Sign out">
              <LogOut className="w-4 h-4 mr-1" aria-hidden="true" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-end mb-2" aria-hidden="true">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-help">
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>Ctrl+N to report</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Press <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Ctrl+N</kbd> to quickly navigate to the incident report form</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ProfessorTab)}>
          <TabsList className="grid w-full grid-cols-5 mb-4">
            <TabsTrigger value="submit" className="gap-1 text-xs sm:text-sm">
              <Plus className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Report</span>
            </TabsTrigger>
            <TabsTrigger value="quick-report" className="gap-1 text-xs sm:text-sm">
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Quick Report</span>
            </TabsTrigger>
            <TabsTrigger value="my-classes" className="gap-1 text-xs sm:text-sm">
              <BookOpen className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">My Classes</span>
            </TabsTrigger>
            <TabsTrigger value="my-tickets" className="gap-1 relative text-xs sm:text-sm">
              <FileText className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Tickets</span>
              {openTickets.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center" aria-label={`${openTickets.length} open tickets`}>
                  {openTickets.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="ticket-detail" disabled={!selectedTicket} className="gap-1 text-xs sm:text-sm">
              <Eye className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Details</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="submit">
            <SubmitIncidentForm onSubmitted={fetchTickets} userId={user.id} />
          </TabsContent>

          <TabsContent value="quick-report">
            <QuickReportTab userId={user.id} onSubmitted={fetchTickets} />
          </TabsContent>

          <TabsContent value="my-classes">
            <MyClassesTab userId={user.id} />
          </TabsContent>

          <TabsContent value="my-tickets">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">My Tickets</h2>
                <Button variant="outline" size="sm" onClick={fetchTickets} disabled={loading} aria-label="Refresh tickets">
                  <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
                </Button>
              </div>

              {ticketsError && (
                <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30" role="alert">
                  <CardContent className="py-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800 dark:text-red-300">{ticketsError}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchTickets} aria-label="Retry loading tickets">
                      <RefreshCw className="w-4 h-4 mr-1" aria-hidden="true" /> Retry
                    </Button>
                  </CardContent>
                </Card>
              )}

              {loading && (
                <div className="space-y-3" aria-label="Loading tickets" aria-busy="true">
                  {[1, 2, 3].map(i => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Skeleton className="w-2.5 h-2.5 rounded-full mt-2" />
                          <div className="flex-1 space-y-2">
                            <div className="flex gap-2">
                              <Skeleton className="h-5 w-20" />
                              <Skeleton className="h-5 w-28" />
                              <Skeleton className="h-5 w-16" />
                            </div>
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {!loading && openTickets.length > 0 && (
                <div className="space-y-2" aria-live="polite">
                  <h3 className="text-sm font-medium text-muted-foreground">Open ({openTickets.length})</h3>
                  {openTickets.map(t => (
                    <TicketCard key={t.id} ticket={t} onClick={() => handleTicketClick(t)} />
                  ))}
                </div>
              )}

              {!loading && resolvedTickets.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Resolved ({resolvedTickets.length})</h3>
                  {resolvedTickets.map(t => (
                    <TicketCard key={t.id} ticket={t} onClick={() => handleTicketClick(t)} />
                  ))}
                </div>
              )}

              {!loading && !ticketsError && tickets.length === 0 && (
                <Card>
                  <CardContent className="py-16 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <FileText className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">No tickets yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">Report your first incident and we&apos;ll triage it automatically.</p>
                    <Button
                      className="bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                      onClick={() => setActiveTab('submit')}
                    >
                      <Plus className="w-4 h-4 mr-1" aria-hidden="true" /> Create Your First Ticket
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ticket-detail">
            {selectedTicket && (
              <TicketDetailView ticket={selectedTicket} onBack={() => setActiveTab('my-tickets')} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ─── QUICK REPORT TAB (Templates Gallery) ───────────────
function QuickReportTab({ userId, onSubmitted }: { userId: string; onSubmitted: () => void }) {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [endorseDialogOpen, setEndorseDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateItem | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [customNotes, setCustomNotes] = useState('');
  const [similarTickets, setSimilarTickets] = useState<Ticket[]>([]);
  const [endorsing, setEndorsing] = useState(false);
  const [endorseResult, setEndorseResult] = useState<EndorseResult | null>(null);

  useEffect(() => {
    Promise.all([
      api.getTemplates().catch(() => ({ templates: [], count: 0 })),
      api.getInstructorClasses(userId).catch(() => ({ classes: [], count: 0 })),
    ]).then(([templatesData, classesData]) => {
      setTemplates(templatesData.templates);
      setClasses(classesData.classes);
      setLoading(false);
    });
  }, [userId]);

  const filteredTemplates = categoryFilter === 'all'
    ? templates
    : templates.filter(t => t.category === categoryFilter);

  const handleOpenEndorse = async (template: TemplateItem) => {
    setSelectedTemplate(template);
    setSelectedClassId('');
    setCustomNotes('');
    setEndorseResult(null);
    setEndorseDialogOpen(true);

    // If the professor has classes, check for similar tickets in the first class's room
    if (classes.length > 0) {
      try {
        const data = await api.getSimilarTickets(classes[0].roomId, template.category);
        setSimilarTickets(data.similarTickets);
      } catch {
        setSimilarTickets([]);
      }
    }
  };

  const handleClassChange = async (classId: string) => {
    setSelectedClassId(classId);
    const cls = classes.find(c => c.id === classId);
    if (cls && selectedTemplate) {
      try {
        const data = await api.getSimilarTickets(cls.roomId, selectedTemplate.category);
        setSimilarTickets(data.similarTickets);
      } catch {
        setSimilarTickets([]);
      }
    }
  };

  const handleEndorse = async () => {
    if (!selectedTemplate) return;
    setEndorsing(true);
    try {
      const result = await api.endorseTemplate(selectedTemplate.id, selectedClassId || undefined, customNotes || undefined);
      setEndorseResult(result);
      onSubmitted();
      toast.success(`Endorsed! Ticket created — Priority ${result.triage.priority} (${result.triage.priorityLabel})`);
    } catch {
      toast.error('Failed to endorse template');
    }
    setEndorsing(false);
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Quick Report — Endorse a Template</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-9 w-full" />)}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <BookmarkPlus className="w-5 h-5 text-[var(--kau-green)]" />
            Quick Report — Endorse a Template
          </h2>
          <p className="text-sm text-muted-foreground">One-click report from pre-built templates. Select a template and endorse it for your class.</p>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={categoryFilter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('all')}
          className={categoryFilter === 'all' ? 'bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white' : ''}
        >
          All
        </Button>
        {TICKET_TYPES.map(tt => {
          const Icon = CATEGORY_ICON_MAP[tt.value] || FileText;
          return (
            <Button
              key={tt.value}
              variant={categoryFilter === tt.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategoryFilter(tt.value)}
              className={categoryFilter === tt.value ? 'bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white' : ''}
            >
              <Icon className="w-3.5 h-3.5 mr-1" />
              {tt.label}
            </Button>
          );
        })}
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-1">No templates available</h3>
            <p className="text-sm text-muted-foreground">Templates will appear here when created by administrators.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => {
            const CatIcon = CATEGORY_ICON_MAP[template.category] || FileText;
            return (
              <Card key={template.id} className="hover:shadow-md transition-shadow hover:border-[var(--kau-green)]/30">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getTicketTypeColor(template.category)}`}>
                      <CatIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm">{template.title}</h3>
                      <Badge className={`text-xs mt-1 ${getTicketTypeColor(template.category)}`}>
                        {getTicketTypeLabel(template.category)}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" /> {template.usageCount} endorsement{template.usageCount !== 1 ? 's' : ''}
                    </span>
                    {template.suggestedSpecialty && (
                      <Badge variant="outline" className="text-xs capitalize">{template.suggestedSpecialty}</Badge>
                    )}
                  </div>
                  <Button
                    className="w-full bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                    size="sm"
                    onClick={() => handleOpenEndorse(template)}
                  >
                    <ThumbsUp className="w-4 h-4 mr-1" aria-hidden="true" /> Endorse This
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Endorse Dialog */}
      <Dialog open={endorseDialogOpen} onOpenChange={setEndorseDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ThumbsUp className="w-5 h-5 text-[var(--kau-green)]" />
              Endorse Template
            </DialogTitle>
            <DialogDescription>
              Create a ticket from this template for your class with one click.
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && (
            <div className="space-y-4">
              {/* Template Info */}
              <Card className="bg-muted/50">
                <CardContent className="p-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm">{selectedTemplate.title}</h4>
                    <Badge className={`text-xs ${getTicketTypeColor(selectedTemplate.category)}`}>
                      {getTicketTypeLabel(selectedTemplate.category)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
                </CardContent>
              </Card>

              {/* Class Selector */}
              <div className="space-y-2">
                <Label>Select Class (auto-fills room)</Label>
                <Select value={selectedClassId} onValueChange={handleClassChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={classes.length === 0 ? 'No classes assigned' : 'Choose a class...'} />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.courseCode} — {cls.courseName} (Room {cls.roomId})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedClass && (
                  <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg text-xs">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Room: <strong>{selectedClass.roomId}</strong> — {selectedClass.building}</span>
                  </div>
                )}
              </div>

              {/* Similar Existing Tickets */}
              {similarTickets.length > 0 && (
                <div className="space-y-2">
                  <Label className="flex items-center gap-1 text-amber-600">
                    <AlertTriangle className="w-3.5 h-3.5" /> Similar existing tickets found
                  </Label>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {similarTickets.slice(0, 3).map(st => (
                      <div key={st.id} className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/20 rounded text-xs">
                        <Badge variant="outline" className="font-mono text-xs">{st.roomId}</Badge>
                        <Badge className={getStatusColor(st.status)}>{st.status.replace('_', ' ')}</Badge>
                        <span className="text-muted-foreground truncate">{truncate(st.description, 40)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Notes */}
              <div className="space-y-2">
                <Label>Custom Notes (optional)</Label>
                <Textarea
                  placeholder="Add any additional context about this issue..."
                  value={customNotes}
                  onChange={e => setCustomNotes(e.target.value)}
                  rows={2}
                  className="resize-none"
                />
              </div>

              {/* Endorse Result */}
              {endorseResult && (
                <Card className={`border-2 ${endorseResult.triage.priority === 1 ? 'border-red-300 bg-red-50 dark:bg-red-950/20' : endorseResult.triage.priority === 2 ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/20' : 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/20'}`}>
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-sm">Ticket Created!</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-xs ${getPriorityColor(endorseResult.triage.priority)}`}>
                        P{endorseResult.triage.priority} — {endorseResult.triage.priorityLabel}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {endorseResult.ticket.id.substring(0, 8)}
                      </Badge>
                    </div>
                    {endorseResult.triage.matchedKeywords.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {endorseResult.triage.matchedKeywords.map(kw => (
                          <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {!endorseResult && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setEndorseDialogOpen(false)}>Cancel</Button>
              <Button
                className="bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                onClick={handleEndorse}
                disabled={endorsing || classes.length === 0}
              >
                {endorsing ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <ThumbsUp className="w-4 h-4 mr-1" />
                )}
                {endorsing ? 'Endorsing...' : 'Endorse & Create Ticket'}
              </Button>
            </DialogFooter>
          )}

          {endorseResult && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setEndorseDialogOpen(false)}>Close</Button>
              <Button className="bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white" onClick={() => setEndorseDialogOpen(false)}>
                Done
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── MY CLASSES TAB ─────────────────────────────────────
function MyClassesTab({ userId }: { userId: string }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getInstructorClasses(userId)
      .then(data => setClasses(data.classes))
      .catch(() => toast.error('Failed to load classes'))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">My Classes</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-[var(--kau-green)]" />
        My Classes
      </h2>

      {classes.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-1">No classes assigned</h3>
            <p className="text-sm text-muted-foreground">Classes you teach will appear here with their room information.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {classes.map(cls => (
            <Card key={cls.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--kau-green)]/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-[var(--kau-green)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{cls.courseCode}</h3>
                    <p className="text-sm text-muted-foreground">{cls.courseName}</p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Room <strong>{cls.roomId}</strong> — {cls.building}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{cls.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{cls.studentCount} students</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{cls.semester}</Badge>
                  {(cls.tickets?.length ?? 0) > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {cls.tickets!.length} open ticket{cls.tickets!.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN VIEW ─────────────────────────────────────────
function AdminView({ user, onLogout }: { user: { id: string; name: string; email: string; role: string }; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchRoom, setSearchRoom] = useState('');
  const [actionToConfirm, setActionToConfirm] = useState<{ ticketId: string; status: string } | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setDashboardError(null);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch {
      setDashboardError('Failed to load dashboard. Try refreshing.');
    }
    setLoading(false);
  }, []);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setTicketsError(null);
    try {
      const filters: Record<string, string> = {};
      if (filterPriority !== 'all') filters.priority = filterPriority;
      if (filterStatus !== 'all') filters.status = filterStatus;
      if (searchRoom) filters.roomId = searchRoom.toUpperCase();
      if (filterType !== 'all') filters.ticketType = filterType;
      const data = await api.getTickets(filters);
      setTickets(data.tickets);
    } catch {
      setTicketsError('Failed to load tickets. Try refreshing.');
    }
    setLoading(false);
  }, [filterPriority, filterStatus, searchRoom, filterType]);

  const fetchContractors = useCallback(async () => {
    try {
      const data = await api.getContractors();
      setContractors(data.contractors);
    } catch { toast.error('Failed to load contractors'); }
  }, []);

  const [adminInitialized, setAdminInitialized] = useState(false);

  useEffect(() => {
    if (!adminInitialized) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchDashboard();
      fetchTickets();
      setAdminInitialized(true);
    }
  }, [adminInitialized, fetchDashboard, fetchTickets]);

  useEffect(() => {
    if (adminInitialized) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchTickets();
    }
  }, [filterPriority, filterStatus, searchRoom, filterType, adminInitialized, fetchTickets]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (activeTab === 'contractors') fetchContractors();
  }, [activeTab, fetchContractors]);

  const handleTicketClick = async (ticket: Ticket) => {
    try {
      const data = await api.getTicket(ticket.id);
      setSelectedTicket(data.ticket);
      setActiveTab('ticket-detail');
    } catch { toast.error('Failed to load ticket details'); }
  };

  const handleAcknowledge = async (ticketId: string) => {
    try {
      await api.acknowledgeTicket(ticketId);
      toast.success('Ticket acknowledged! SLA timer stopped.');
      if (selectedTicket) {
        const data = await api.getTicket(ticketId);
        setSelectedTicket(data.ticket);
      }
      fetchDashboard();
    } catch { toast.error('Failed to acknowledge'); }
  };

  const handleAssign = async (ticketId: string, contractorId: string) => {
    try {
      await api.assignContractor(ticketId, contractorId);
      toast.success('Contractor assigned! WhatsApp notification sent (stub).');
      if (selectedTicket) {
        const data = await api.getTicket(ticketId);
        setSelectedTicket(data.ticket);
      }
      fetchTickets();
      fetchDashboard();
    } catch { toast.error('Failed to assign contractor'); }
  };

  const handleStatusUpdate = async (ticketId: string, status: string) => {
    const isDestructive = status === 'resolved' || status === 'escalated';
    if (isDestructive && !actionToConfirm) {
      setActionToConfirm({ ticketId, status });
      return;
    }
    try {
      await api.updateTicketStatus(ticketId, status);
      toast.success(`Ticket status updated to: ${status}`);
      if (selectedTicket) {
        const data = await api.getTicket(ticketId);
        setSelectedTicket(data.ticket);
      }
      fetchTickets();
      fetchDashboard();
    } catch { toast.error('Failed to update status'); }
    setActionToConfirm(null);
  };

  // Compute repeat issues from tickets
  const repeatIssues = useMemo(() => {
    if (!tickets.length) return [];
    const roomMap = new Map<string, { roomId: string; count: number; tickets: Ticket[] }>();
    tickets.forEach(t => {
      if (t.isRepeat) {
        const existing = roomMap.get(t.roomId) || { roomId: t.roomId, count: 0, tickets: [] };
        existing.count++;
        existing.tickets.push(t);
        roomMap.set(t.roomId, existing);
      }
    });
    return Array.from(roomMap.values()).sort((a, b) => b.count - a.count);
  }, [tickets]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <aside className="hidden md:flex w-64 bg-white dark:bg-gray-900 border-r flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[var(--kau-green)] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm">ClassResolve</p>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'tickets', label: 'Ticket Queue', icon: FileText },
            { id: 'contractors', label: 'Contractors', icon: Users },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as AdminTab)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                activeTab === item.id
                  ? 'bg-[var(--kau-green)] text-white'
                  : 'hover:bg-accent text-muted-foreground'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {item.id === 'tickets' && stats && stats.summary.totalOpen > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {stats.summary.priority1Open}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t">
          <div className="flex items-center gap-2 p-2">
            <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs font-bold">
              {user.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground">Administrator</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onLogout} aria-label="Sign out">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0" role="main">
        <header className="md:hidden sticky top-0 z-50 bg-white dark:bg-gray-900 border-b px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--kau-green)] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <span className="font-bold text-sm">ClassResolve</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onLogout} aria-label="Sign out">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <div className="md:hidden flex border-b bg-white dark:bg-gray-900">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'tickets', label: 'Tickets', icon: FileText },
            { id: 'contractors', label: 'Team', icon: Users },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as AdminTab)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs ${
                activeTab === item.id ? 'text-[var(--kau-green)] border-b-2 border-[var(--kau-green)]' : 'text-muted-foreground'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <Button variant="outline" size="sm" onClick={fetchDashboard} aria-label="Refresh dashboard">
                  <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
                </Button>
              </div>

              {dashboardError && (
                <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30" role="alert">
                  <CardContent className="py-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800 dark:text-red-300">{dashboardError}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchDashboard} aria-label="Retry loading dashboard">
                      <RefreshCw className="w-4 h-4 mr-1" aria-hidden="true" /> Retry
                    </Button>
                  </CardContent>
                </Card>
              )}

              {loading && !stats && !dashboardError && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-2">
                              <Skeleton className="h-3 w-24" />
                              <Skeleton className="h-8 w-12" />
                            </div>
                            <Skeleton className="h-10 w-10 rounded-lg" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {stats && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <SummaryCard title="Total Open" value={stats.summary.totalOpen} icon={<FileText className="w-5 h-5" />} color="blue" />
                    <SummaryCard title="P1 — Immediate" value={stats.summary.priority1Open} icon={<Flame className="w-5 h-5" />} color="red" urgent />
                    <SummaryCard title="P2 — Urgent" value={stats.summary.priority2Open} icon={<AlertTriangle className="w-5 h-5" />} color="amber" />
                    <SummaryCard title="Resolved" value={stats.summary.totalResolved} icon={<CheckCircle className="w-5 h-5" />} color="green" />
                  </div>

                  {(stats.summary.slaOverdue > 0 || stats.summary.totalEscalated > 0) && (
                    <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
                      <CardContent className="py-4 flex items-center gap-3">
                        <Siren className="w-6 h-6 text-red-600 dark:text-red-400" aria-hidden="true" />
                        <div className="flex-1">
                          <p className="font-semibold text-red-800 dark:text-red-300">
                            {stats.summary.slaOverdue > 0 && `${stats.summary.slaOverdue} SLA-breached ticket(s) • `}
                            {stats.summary.totalEscalated > 0 && `${stats.summary.totalEscalated} escalated ticket(s)`}
                          </p>
                          <p className="text-sm text-red-600 dark:text-red-400">Immediate attention required!</p>
                        </div>
                        <Button size="sm" variant="destructive" onClick={() => setActiveTab('tickets')} aria-label="View urgent tickets">
                          View Tickets
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-3">
                      <h2 className="text-lg font-semibold">Recent Unresolved Tickets</h2>
                      {stats.recentTickets.length === 0 ? (
                        <Card><CardContent className="py-8 text-center text-muted-foreground">No unresolved tickets</CardContent></Card>
                      ) : (
                        <div className="space-y-2">
                          {stats.recentTickets.map(t => (
                            <TicketCard key={t.id} ticket={t} onClick={() => handleTicketClick(t)} showReporter />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h2 className="text-lg font-semibold">Rooms with Open Issues</h2>
                      <Card>
                        <CardContent className="p-4">
                          {stats.roomGroups.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-4">No room groups</p>
                          ) : (
                            <div className="space-y-2">
                              {stats.roomGroups.map(rg => (
                                <div key={rg.roomId} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent/50 cursor-pointer"
                                  onClick={() => { setSearchRoom(rg.roomId); setActiveTab('tickets'); }}>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm font-medium">{rg.roomId}</span>
                                  </div>
                                  <Badge variant="secondary">{rg.ticketCount}</Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Repeat Issues Section */}
                      {repeatIssues.length > 0 && (
                        <>
                          <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Repeat className="w-5 h-5 text-red-500" /> Repeat Issues
                          </h2>
                          <Card className="border-red-200 dark:border-red-900">
                            <CardContent className="p-4">
                              <div className="space-y-2">
                                {repeatIssues.slice(0, 5).map(ri => (
                                  <div key={ri.roomId} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent/50 cursor-pointer"
                                    onClick={() => { setSearchRoom(ri.roomId); setActiveTab('tickets'); }}>
                                    <div className="flex items-center gap-2">
                                      <Repeat className="w-4 h-4 text-red-500" />
                                      <span className="text-sm font-medium">{ri.roomId}</span>
                                    </div>
                                    <Badge variant="destructive" className="text-xs">{ri.count} repeat{ri.count !== 1 ? 's' : ''}</Badge>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tickets Tab */}
          {activeTab === 'tickets' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h1 className="text-2xl font-bold">Ticket Queue</h1>
                <Button variant="outline" size="sm" onClick={fetchTickets} aria-label="Refresh ticket queue">
                  <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
                </Button>
              </div>

              <div className="flex flex-wrap gap-3">
                <Select value={filterPriority} onValueChange={setFilterPriority}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="1">P1 — Immediate</SelectItem>
                    <SelectItem value="2">P2 — Urgent</SelectItem>
                    <SelectItem value="3">P3 — Routine</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="assigned">Assigned</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {TICKET_TYPES.map(tt => (
                      <SelectItem key={tt.value} value={tt.value}>{tt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    placeholder="Search by room ID..."
                    value={searchRoom}
                    onChange={e => setSearchRoom(e.target.value)}
                    className="pl-9"
                    aria-label="Search by room ID"
                  />
                </div>
              </div>

              {ticketsError && (
                <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30" role="alert">
                  <CardContent className="py-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800 dark:text-red-300">{ticketsError}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchTickets} aria-label="Retry loading tickets">
                      <RefreshCw className="w-4 h-4 mr-1" aria-hidden="true" /> Retry
                    </Button>
                  </CardContent>
                </Card>
              )}

              {loading ? (
                <div className="space-y-2" aria-label="Loading tickets" aria-busy="true">
                  {[1, 2, 3, 4].map(i => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Skeleton className="w-2.5 h-2.5 rounded-full mt-2" />
                          <div className="flex-1 space-y-2">
                            <div className="flex gap-2">
                              <Skeleton className="h-5 w-20" />
                              <Skeleton className="h-5 w-28" />
                              <Skeleton className="h-5 w-16" />
                            </div>
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : tickets.length === 0 ? (
                <Card>
                  <CardContent className="py-16 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <FileText className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">No tickets found</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {filterPriority !== 'all' || filterStatus !== 'all' || searchRoom || filterType !== 'all'
                        ? 'Try adjusting your filters to find what you\'re looking for.'
                        : 'No tickets have been created yet.'}
                    </p>
                    {(filterPriority !== 'all' || filterStatus !== 'all' || searchRoom || filterType !== 'all') && (
                      <Button variant="outline" onClick={() => { setFilterPriority('all'); setFilterStatus('all'); setSearchRoom(''); setFilterType('all'); }}>
                        <X className="w-4 h-4 mr-1" aria-hidden="true" /> Clear Filters
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2" aria-live="polite">
                  {tickets.map(t => (
                    <TicketCard key={t.id} ticket={t} onClick={() => handleTicketClick(t)} showReporter />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Ticket Detail Tab */}
          {activeTab === 'ticket-detail' && selectedTicket && (
            <AdminTicketDetail
              ticket={selectedTicket}
              contractors={contractors}
              onBack={() => { setActiveTab('tickets'); fetchTickets(); }}
              onAcknowledge={handleAcknowledge}
              onAssign={handleAssign}
              onStatusUpdate={handleStatusUpdate}
            />
          )}

          {/* Contractors Tab */}
          {activeTab === 'contractors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Contractor Management</h1>
                <Button variant="outline" size="sm" onClick={fetchContractors} aria-label="Refresh contractors">
                  <RefreshCw className="w-4 h-4 mr-1" aria-hidden="true" /> Refresh
                </Button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {contractors.map(c => (
                  <Card key={c.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                          <Wrench className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-sm text-muted-foreground">{c.email}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {c.specialty && (
                              <Badge variant="secondary" className="capitalize">{c.specialty}</Badge>
                            )}
                            <Badge variant="outline">{c._count.assignedTickets} assigned</Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {contractors.length === 0 && (
                  <Card className="md:col-span-2">
                    <CardContent className="py-16 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <Wrench className="w-8 h-8 text-amber-400" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-semibold mb-1">No contractors</h3>
                      <p className="text-sm text-muted-foreground">Contractors will appear here once they are added to the system.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// ─── SHARED COMPONENTS ──────────────────────────────────

function SummaryCard({ title, value, icon, color, urgent }: {
  title: string; value: number; icon: React.ReactNode; color: string; urgent?: boolean;
}) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  };
  const iconBg: Record<string, string> = {
    blue: 'bg-blue-100 dark:bg-blue-900/50',
    red: 'bg-red-100 dark:bg-red-900/50',
    amber: 'bg-amber-100 dark:bg-amber-900/50',
    green: 'bg-emerald-100 dark:bg-emerald-900/50',
  };

  return (
    <Card className={urgent && value > 0 ? 'border-red-200 dark:border-red-800 ring-2 ring-red-100 dark:ring-red-900' : ''}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className={`text-2xl font-bold ${colorMap[color]?.split(' ')[1] || ''}`}>{value}</p>
          </div>
          <div className={`w-10 h-10 rounded-lg ${iconBg[color]} flex items-center justify-center ${colorMap[color]?.split(' ')[1] || ''}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TicketCard({ ticket, onClick, showReporter }: { ticket: Ticket; onClick: () => void; showReporter?: boolean }) {
  const sla = formatSlaRemaining(ticket.slaDeadline);
  const CatIcon = CATEGORY_ICON_MAP[ticket.ticketType] || FileText;

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-all hover:border-[var(--kau-green)]/30"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
      aria-label={`Ticket for room ${ticket.roomId}, Priority ${ticket.priority} ${getPriorityLabel(ticket.priority)}, Status ${ticket.status.replace('_', ' ')}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0 ${getPriorityDot(ticket.priority)}`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-xs font-mono">
                <MapPin className="w-3 h-3 mr-1" /> {ticket.roomId}
              </Badge>
              <Badge className={`text-xs ${getPriorityColor(ticket.priority)}`}>
                P{ticket.priority} — {getPriorityLabel(ticket.priority)}
              </Badge>
              <Badge className={`text-xs ${getStatusColor(ticket.status)}`}>
                {ticket.status.replace('_', ' ')}
              </Badge>
              {ticket.ticketType && (
                <Badge className={`text-xs ${getTicketTypeColor(ticket.ticketType)}`}>
                  <CatIcon className="w-3 h-3 mr-1" /> {getTicketTypeLabel(ticket.ticketType)}
                </Badge>
              )}
              {ticket.isRepeat && (
                <Badge variant="destructive" className="text-xs">
                  <Repeat className="w-3 h-3 mr-1" /> REPEAT
                </Badge>
              )}
              {ticket.class?.courseCode && (
                <Badge variant="outline" className="text-xs">
                  <BookOpen className="w-3 h-3 mr-1" /> {ticket.class.courseCode}
                </Badge>
              )}
            </div>
            <p className="text-sm mt-1.5 text-foreground/90">{truncate(ticket.description, 120)}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTimeAgo(ticket.createdAt)}</span>
              {showReporter && ticket.reporter && (
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {ticket.reporter.name}</span>
              )}
              {ticket.assignedContractor && (
                <span className="flex items-center gap-1"><Wrench className="w-3 h-3" /> {ticket.assignedContractor.name}</span>
              )}
            </div>
          </div>
          {ticket.priority === 1 && ticket.status !== 'resolved' && (
            <div className="flex-shrink-0">
              {sla.urgent ? (
                <Badge variant="destructive" className="text-xs animate-pulse">{sla.text}</Badge>
              ) : (
                <Badge variant="outline" className="text-xs text-red-600 border-red-200">{sla.text}</Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── SUBMIT INCIDENT FORM ───────────────────────────────
function SubmitIncidentForm({ onSubmitted, userId }: { onSubmitted: () => void; userId: string }) {
  const [roomId, setRoomId] = useState('');
  const [description, setDescription] = useState('');
  const [ticketType, setTicketType] = useState<string>('maintenance');
  const [classId, setClassId] = useState<string>('');
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [similarTickets, setSimilarTickets] = useState<Ticket[]>([]);
  const [roomWarning, setRoomWarning] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [descriptionTouched, setDescriptionTouched] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{ ticket: Ticket; triage: { priority: number; priorityLabel: string; priorityColor: string; matchedKeywords: string[] } } | null>(null);

  const MAX_DESCRIPTION_LENGTH = 2000;
  const MIN_DESCRIPTION_LENGTH = 10;
  const descriptionLength = description.length;
  const isDescriptionTooShort = descriptionTouched && descriptionLength > 0 && descriptionLength < MIN_DESCRIPTION_LENGTH;
  const isDescriptionValid = descriptionLength >= MIN_DESCRIPTION_LENGTH;
  const canSubmit = roomId && isDescriptionValid && !submitting;

  // Load classes for this instructor
  useEffect(() => {
    api.getInstructorClasses(userId)
      .then(data => setClasses(data.classes))
      .catch(() => {});
  }, [userId]);

  // When class is selected, auto-fill room and check for similar tickets
  useEffect(() => {
    if (classId) {
      const cls = classes.find(c => c.id === classId);
      if (cls) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRoomId(cls.roomId);
      }
    }
  }, [classId, classes]);

  // When room is selected, check for similar tickets and warnings
  useEffect(() => {
    if (!roomId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSimilarTickets([]);
      setRoomWarning(null);
      return;
    }
    api.getSimilarTickets(roomId, ticketType !== 'maintenance' ? ticketType : undefined)
      .then(data => {
        setSimilarTickets(data.similarTickets);
        const openTickets = data.similarTickets.filter(t => t.status !== 'resolved');
        if (openTickets.length > 0) {
          setRoomWarning(`${openTickets.length} open ticket${openTickets.length !== 1 ? 's' : ''} already exist in room ${roomId}`);
        } else {
          setRoomWarning(null);
        }
      })
      .catch(() => {
        setSimilarTickets([]);
        setRoomWarning(null);
      });
  }, [roomId, ticketType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const data = await api.createTicket({
        roomId,
        description,
        ticketType,
        classId: classId || undefined,
      });
      setResult({ ticket: data.ticket, triage: data.triage });
      setRoomId('');
      setDescription('');
      setTicketType('maintenance');
      setClassId('');
      setDescriptionTouched(false);
      onSubmitted();
      toast.success(`Ticket created — Priority ${data.triage.priority} (${data.triage.priorityLabel})`);
    } catch {
      setSubmitError('Failed to submit incident. Please try again.');
    }
    setSubmitting(false);
  };

  const selectedClass = classes.find(c => c.id === classId);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-[var(--kau-green)]" />
            Report an Incident
          </CardTitle>
          <CardDescription>
            Describe the issue and select the room. The system will automatically triage and assign priority.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Ticket Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Issue Type</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {TICKET_TYPES.map(tt => {
                  const Icon = CATEGORY_ICON_MAP[tt.value] || FileText;
                  return (
                    <button
                      key={tt.value}
                      type="button"
                      onClick={() => setTicketType(tt.value)}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-sm transition-colors ${
                        ticketType === tt.value
                          ? 'border-[var(--kau-green)] bg-[var(--kau-green)]/5 text-[var(--kau-green)]'
                          : 'hover:bg-accent/50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Class Selector (optional) */}
            {classes.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  Class (optional — auto-fills room)
                </label>
                <Select value={classId} onValueChange={value => setClassId(value === 'none' ? '' : value)}>
                  <SelectTrigger><SelectValue placeholder="Select a class to auto-fill room..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No class</SelectItem>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.courseCode} — {cls.courseName} (Room {cls.roomId})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedClass && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Room auto-filled: <strong>{selectedClass.roomId}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Room ID */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                Room ID
                {roomId && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-label="Room selected" />
                )}
              </label>
              <div className="flex gap-2">
                <Select value={roomId} onValueChange={setRoomId}>
                  <SelectTrigger className="flex-1" aria-label="Select a room"><SelectValue placeholder="Select a room..." /></SelectTrigger>
                  <SelectContent>
                    {KAU_ROOMS.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Or type manually"
                  value={roomId}
                  onChange={e => setRoomId(e.target.value)}
                  className="w-40"
                  aria-label="Type room ID manually"
                />
              </div>
              {!roomId && !classId && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" aria-hidden="true" /> Please select or enter a room ID
                </p>
              )}
            </div>

            {/* Room Warning */}
            {roomWarning && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-800 dark:text-amber-300">{roomWarning}</p>
              </div>
            )}

            {/* Similar Tickets */}
            {similarTickets.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Similar existing tickets
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {similarTickets.slice(0, 5).map(st => (
                    <div key={st.id} className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/20 rounded text-xs">
                      <Badge variant="outline" className="font-mono text-xs">{st.roomId}</Badge>
                      <Badge className={getStatusColor(st.status)}>{st.status.replace('_', ' ')}</Badge>
                      <span className="text-muted-foreground truncate">{truncate(st.description, 40)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Describe the issue in detail. For example: 'Fire alarm triggered in the lecture hall, smoke detected near the electrical panel'"
                value={description}
                onChange={e => {
                  if (e.target.value.length <= MAX_DESCRIPTION_LENGTH) {
                    setDescription(e.target.value);
                  }
                }}
                onBlur={() => setDescriptionTouched(true)}
                rows={4}
                className={`resize-none ${isDescriptionTooShort ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : descriptionTouched && isDescriptionValid ? 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/20' : ''}`}
                aria-label="Incident description"
                aria-describedby="description-counter description-error"
                aria-invalid={isDescriptionTooShort}
              />
              <div className="flex items-center justify-between">
                {isDescriptionTooShort ? (
                  <p id="description-error" className="text-xs text-red-500 flex items-center gap-1" role="alert">
                    <AlertCircle className="w-3 h-3" aria-hidden="true" />
                    Description must be at least {MIN_DESCRIPTION_LENGTH} characters ({MIN_DESCRIPTION_LENGTH - descriptionLength} more needed)
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    The triage engine scans for safety keywords: fire, flood, gas, smoke, electrical, etc.
                  </p>
                )}
                <p id="description-counter" className={`text-xs ${descriptionLength > MAX_DESCRIPTION_LENGTH * 0.9 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                  {descriptionLength}/{MAX_DESCRIPTION_LENGTH} characters
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Photo upload available after ticket creation (S3 stub active)</span>
            </div>

            {submitError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg" role="alert">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" aria-hidden="true" />
                <p className="text-sm text-red-700 dark:text-red-300 flex-1">{submitError}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => setSubmitError(null)}>
                  Dismiss
                </Button>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white h-11"
              disabled={!canSubmit}
              aria-disabled={!canSubmit}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" aria-hidden="true" />
              ) : (
                <Send className="w-4 h-4 mr-2" aria-hidden="true" />
              )}
              {submitting ? 'Submitting...' : canSubmit ? 'Submit Report' : !roomId ? 'Select a room to submit' : `Need ${MIN_DESCRIPTION_LENGTH - descriptionLength} more character${MIN_DESCRIPTION_LENGTH - descriptionLength !== 1 ? 's' : ''}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Triage Result */}
      {result && (
        <Card className={`border-2 ${result.triage.priority === 1 ? 'border-red-300 bg-red-50 dark:bg-red-950/20' : result.triage.priority === 2 ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/20' : 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/20'}`}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              {result.triage.priority === 1 ? <Siren className="w-5 h-5 text-red-600" /> : result.triage.priority === 2 ? <AlertTriangle className="w-5 h-5 text-amber-600" /> : <CheckCircle className="w-5 h-5 text-emerald-600" />}
              Triage Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Badge className={`text-sm ${getPriorityColor(result.triage.priority)}`}>
                Priority {result.triage.priority} — {result.triage.priorityLabel}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs">
                {result.ticket.id.substring(0, 8)}
              </Badge>
            </div>
            {result.triage.matchedKeywords.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Matched Keywords:</p>
                <div className="flex flex-wrap gap-1">
                  {result.triage.matchedKeywords.map(kw => (
                    <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
                  ))}
                </div>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {result.triage.priority === 1
                ? 'Immediate notification sent to admin and facilities head (stub). SLA timer: 15 minutes.'
                : result.triage.priority === 2
                ? 'Admin notified via WhatsApp (stub). SLA timer: 4 hours.'
                : 'Added to daily digest (stub). SLA timer: 2 days.'}
            </p>
            <Button variant="outline" size="sm" onClick={() => setResult(null)}>
              <X className="w-4 h-4 mr-1" /> Dismiss
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Keyword Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" aria-hidden="true" /> Triage Keyword Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-semibold text-red-600">P1 — Immediate (15min SLA)</p>
              <p className="text-muted-foreground">fire, flood, smoke, gas, spark, exposed wire, short circuit, electrical hazard, chemical spill, structural damage, collapse, power outage...</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-amber-600">P2 — Urgent (4hr SLA)</p>
              <p className="text-muted-foreground">broken, not working, damaged, leaking, overheating, AC not working, no cooling, projector broken, no internet, WiFi down, door stuck...</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-emerald-600">P3 — Routine (2-day SLA)</p>
              <p className="text-muted-foreground">Everything else: light bulb replacement, whiteboard cleaning, cosmetic issues, general maintenance requests...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── TICKET DETAIL VIEW (Professor) ─────────────────────
function TicketDetailView({ ticket, onBack }: { ticket: Ticket; onBack: () => void }) {
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [similarTickets, setSimilarTickets] = useState<Ticket[]>([]);
  const sla = formatSlaRemaining(ticket.slaDeadline);

  useEffect(() => {
    api.getComments(ticket.id).then(data => setComments(data.comments)).catch(() => {});
    api.getSimilarTickets(ticket.roomId, ticket.ticketType).then(data => setSimilarTickets(data.similarTickets)).catch(() => {});
  }, [ticket.id, ticket.roomId, ticket.ticketType]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const data = await api.addComment(ticket.id, newComment);
      setComments(prev => [data.comment, ...prev]);
      setNewComment('');
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
  };

  const CatIcon = CATEGORY_ICON_MAP[ticket.ticketType] || FileText;

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} aria-label="Back to tickets">
        <ChevronLeft className="w-4 h-4 mr-1" aria-hidden="true" /> Back to Tickets
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono">
                  <MapPin className="w-3 h-3 mr-1" /> {ticket.roomId}
                </Badge>
                <Badge className={getPriorityColor(ticket.priority)}>
                  P{ticket.priority} — {getPriorityLabel(ticket.priority)}
                </Badge>
                <Badge className={getStatusColor(ticket.status)}>
                  {ticket.status.replace('_', ' ')}
                </Badge>
                {ticket.ticketType && (
                  <Badge className={getTicketTypeColor(ticket.ticketType)}>
                    <CatIcon className="w-3 h-3 mr-1" /> {getTicketTypeLabel(ticket.ticketType)}
                  </Badge>
                )}
                {ticket.isRepeat && (
                  <Badge variant="destructive">
                    <Repeat className="w-3 h-3 mr-1" /> REPEAT
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Created {formatTimeAgo(ticket.createdAt)} • ID: {ticket.id.substring(0, 12)}
              </p>
            </div>
            {ticket.priority === 1 && ticket.status !== 'resolved' && (
              <Badge variant={sla.urgent ? 'destructive' : 'outline'} className={sla.urgent ? 'animate-pulse' : 'text-red-600 border-red-200'}>
                <Clock className="w-3 h-3 mr-1" /> {sla.text}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Description</p>
            <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-lg">{ticket.description}</p>
          </div>

          {/* Class Info */}
          {ticket.class && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Class: <strong>{ticket.class.courseCode}</strong> — {ticket.class.courseName} (Room {ticket.class.roomId})</span>
            </div>
          )}

          {/* Template Info */}
          {ticket.template && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <BookmarkPlus className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Created from template: <strong>{ticket.template.title}</strong></span>
              <Badge className={`text-xs ${getTicketTypeColor(ticket.template.category)}`}>
                {getTicketTypeLabel(ticket.template.category)}
              </Badge>
            </div>
          )}

          {/* Endorsement Info */}
          {ticket.endorsements && ticket.endorsements.length > 0 && (
            <div className="space-y-2">
              {ticket.endorsements.map(endo => (
                <div key={endo.id} className="p-3 bg-[var(--kau-green)]/5 border border-[var(--kau-green)]/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <ThumbsUp className="w-4 h-4 text-[var(--kau-green)]" />
                    <span className="text-sm font-medium">Endorsed by {endo.endorser?.name || 'Unknown'}</span>
                    <span className="text-xs text-muted-foreground">{formatTimeAgo(endo.createdAt)}</span>
                  </div>
                  {endo.template && (
                    <p className="text-xs text-muted-foreground">Template: {endo.template.title}</p>
                  )}
                  {endo.class && (
                    <p className="text-xs text-muted-foreground">Class: {endo.class.courseCode}</p>
                  )}
                  {endo.customNotes && (
                    <p className="text-xs text-muted-foreground mt-1">Notes: {endo.customNotes}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {ticket.assignedContractor && (
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Assigned to: <strong>{ticket.assignedContractor.name}</strong></span>
              {ticket.assignedContractor.specialty && (
                <Badge variant="secondary" className="text-xs capitalize">{ticket.assignedContractor.specialty}</Badge>
              )}
            </div>
          )}

          {/* Timeline */}
          <div>
            <p className="text-sm font-medium mb-2">Timeline</p>
            <div className="space-y-2">
              <TimelineItem label="Created" time={ticket.createdAt} active={ticket.status === 'open'} />
              {ticket.acknowledgedAt && <TimelineItem label="Acknowledged" time={ticket.acknowledgedAt} active={ticket.status === 'assigned'} />}
              {ticket.resolvedAt && <TimelineItem label="Resolved" time={ticket.resolvedAt} active />}
            </div>
          </div>

          {/* Similar Tickets */}
          {similarTickets.length > 1 && (
            <div>
              <p className="text-sm font-medium mb-2 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Similar Tickets ({similarTickets.length - 1})
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {similarTickets.filter(st => st.id !== ticket.id).slice(0, 5).map(st => (
                  <div key={st.id} className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/20 rounded text-xs">
                    <Badge variant="outline" className="font-mono text-xs">{st.roomId}</Badge>
                    <Badge className={getStatusColor(st.status)}>{st.status.replace('_', ' ')}</Badge>
                    <Badge className={getPriorityColor(st.priority)}>P{st.priority}</Badge>
                    <span className="text-muted-foreground truncate">{truncate(st.description, 40)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div>
            <p className="text-sm font-medium mb-2">Comments</p>
            <div className="flex gap-2 mb-3">
              <Input
                placeholder="Add a comment..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddComment()}
              />
              <Button size="icon" onClick={handleAddComment} disabled={!newComment.trim()} aria-label="Submit comment">
                <Send className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {comments.map(c => (
                <div key={c.id} className="flex gap-2 p-2 rounded-lg bg-muted/50">
                  <div className="w-7 h-7 rounded-full bg-[var(--kau-green)]/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-[var(--kau-green)]">
                      {c.user?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || '?'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{c.user?.name}</span>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-sm">{c.content}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No comments yet</p>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TimelineItem({ label, time, active }: { label: string; time: string; active?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-3 h-3 rounded-full ${active ? 'bg-[var(--kau-green)]' : 'bg-muted-foreground/30'}`} />
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{new Date(time).toLocaleString()}</p>
      </div>
    </div>
  );
}

// ─── ADMIN TICKET DETAIL ────────────────────────────────
function AdminTicketDetail({ ticket, contractors, onBack, onAcknowledge, onAssign, onStatusUpdate }: {
  ticket: Ticket;
  contractors: Contractor[];
  onBack: () => void;
  onAcknowledge: (id: string) => void;
  onAssign: (ticketId: string, contractorId: string) => void;
  onStatusUpdate: (ticketId: string, status: string) => void;
}) {
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [assignContractorId, setAssignContractorId] = useState('');
  const [similarTickets, setSimilarTickets] = useState<Ticket[]>([]);
  const sla = formatSlaRemaining(ticket.slaDeadline);

  useEffect(() => {
    api.getComments(ticket.id).then(data => setComments(data.comments)).catch(() => {});
    api.getSimilarTickets(ticket.roomId, ticket.ticketType).then(data => setSimilarTickets(data.similarTickets)).catch(() => {});
  }, [ticket.id, ticket.roomId, ticket.ticketType]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const data = await api.addComment(ticket.id, newComment);
      setComments(prev => [data.comment, ...prev]);
      setNewComment('');
    } catch { toast.error('Failed to add comment'); }
  };

  const CatIcon = CATEGORY_ICON_MAP[ticket.ticketType] || FileText;

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} aria-label="Back to ticket queue">
        <ChevronLeft className="w-4 h-4 mr-1" aria-hidden="true" /> Back to Queue
      </Button>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="font-mono"><MapPin className="w-3 h-3 mr-1" /> {ticket.roomId}</Badge>
                    <Badge className={getPriorityColor(ticket.priority)}>P{ticket.priority} — {getPriorityLabel(ticket.priority)}</Badge>
                    <Badge className={getStatusColor(ticket.status)}>{ticket.status.replace('_', ' ')}</Badge>
                    {ticket.ticketType && (
                      <Badge className={getTicketTypeColor(ticket.ticketType)}>
                        <CatIcon className="w-3 h-3 mr-1" /> {getTicketTypeLabel(ticket.ticketType)}
                      </Badge>
                    )}
                    {ticket.isRepeat && (
                      <Badge variant="destructive">
                        <Repeat className="w-3 h-3 mr-1" /> REPEAT
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Created {formatTimeAgo(ticket.createdAt)} by {ticket.reporter?.name} • ID: {ticket.id.substring(0, 12)}
                  </p>
                </div>
                {ticket.priority === 1 && ticket.status !== 'resolved' && (
                  <Badge variant={sla.urgent ? 'destructive' : 'outline'} className={sla.urgent ? 'animate-pulse' : ''}>
                    <Clock className="w-3 h-3 mr-1" /> {sla.text}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-1">Description</p>
                <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-lg">{ticket.description}</p>
              </div>

              {/* Class Info */}
              {ticket.class && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Class: <strong>{ticket.class.courseCode}</strong> — {ticket.class.courseName} (Room {ticket.class.roomId})</span>
                </div>
              )}

              {/* Template Info */}
              {ticket.template && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <BookmarkPlus className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Created from template: <strong>{ticket.template.title}</strong></span>
                  <Badge className={`text-xs ${getTicketTypeColor(ticket.template.category)}`}>
                    {getTicketTypeLabel(ticket.template.category)}
                  </Badge>
                </div>
              )}

              {/* Endorsement Info */}
              {ticket.endorsements && ticket.endorsements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium flex items-center gap-1">
                    <ThumbsUp className="w-4 h-4 text-[var(--kau-green)]" /> Endorsements
                  </p>
                  {ticket.endorsements.map(endo => (
                    <div key={endo.id} className="p-3 bg-[var(--kau-green)]/5 border border-[var(--kau-green)]/20 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <ThumbsUp className="w-4 h-4 text-[var(--kau-green)]" />
                        <span className="text-sm font-medium">Endorsed by {endo.endorser?.name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{formatTimeAgo(endo.createdAt)}</span>
                      </div>
                      {endo.template && (
                        <p className="text-xs text-muted-foreground">Template: {endo.template.title}</p>
                      )}
                      {endo.class && (
                        <p className="text-xs text-muted-foreground">Class: {endo.class.courseCode} — {endo.class.courseName}</p>
                      )}
                      {endo.customNotes && (
                        <p className="text-xs text-muted-foreground mt-1 italic">&quot;{endo.customNotes}&quot;</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {ticket.assignedContractor && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <Wrench className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Assigned to: <strong>{ticket.assignedContractor.name}</strong></span>
                  {ticket.assignedContractor.specialty && (
                    <Badge variant="secondary" className="text-xs capitalize">{ticket.assignedContractor.specialty}</Badge>
                  )}
                </div>
              )}

              {/* Timeline */}
              <div>
                <p className="text-sm font-medium mb-2">Timeline</p>
                <div className="space-y-2">
                  <TimelineItem label="Created" time={ticket.createdAt} active />
                  {ticket.acknowledgedAt && <TimelineItem label="Acknowledged" time={ticket.acknowledgedAt} />}
                  {ticket.assignedContractorId && <TimelineItem label="Contractor Assigned" time={ticket.updatedAt} />}
                  {ticket.resolvedAt && <TimelineItem label="Resolved" time={ticket.resolvedAt} />}
                </div>
              </div>

              {/* Escalation History */}
              {ticket.escalations && ticket.escalations.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2 text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" aria-hidden="true" /> Escalation History
                  </p>
                  {ticket.escalations.map(e => (
                    <div key={e.id} className="p-2 bg-red-50 dark:bg-red-950/20 rounded-lg text-sm mb-1">
                      <p>{e.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatTimeAgo(e.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Similar Tickets */}
              {similarTickets.length > 1 && (
                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-500" /> Similar Tickets ({similarTickets.length - 1})
                  </p>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {similarTickets.filter(st => st.id !== ticket.id).slice(0, 5).map(st => (
                      <div key={st.id} className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/20 rounded text-xs">
                        <Badge variant="outline" className="font-mono text-xs">{st.roomId}</Badge>
                        <Badge className={getStatusColor(st.status)}>{st.status.replace('_', ' ')}</Badge>
                        <Badge className={getPriorityColor(st.priority)}>P{st.priority}</Badge>
                        <span className="text-muted-foreground truncate">{truncate(st.description, 40)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments */}
              <div>
                <p className="text-sm font-medium mb-2">Comments ({comments.length})</p>
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                  />
                  <Button size="icon" onClick={handleAddComment} disabled={!newComment.trim()} aria-label="Submit comment">
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
                <ScrollArea className="max-h-64">
                  <div className="space-y-2">
                    {comments.map(c => (
                      <div key={c.id} className="flex gap-2 p-2 rounded-lg bg-muted/50">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary">{c.user?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || '?'}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium">{c.user?.name}</span>
                            <Badge variant="outline" className="text-xs">{c.user?.role}</Badge>
                            <span className="text-xs text-muted-foreground">{formatTimeAgo(c.createdAt)}</span>
                          </div>
                          <p className="text-sm">{c.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Actions Sidebar */}
        <div className="space-y-4">
          {/* SLA Card */}
          {ticket.priority === 1 && ticket.status !== 'resolved' && (
            <Card className={sla.urgent ? 'border-red-300 dark:border-red-800' : ''}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Clock className="w-4 h-4" aria-hidden="true" /> SLA Timer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-lg font-bold ${sla.urgent ? 'text-red-600' : 'text-foreground'}`}>
                  {sla.text}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Priority 1: 15-minute response SLA
                </p>
                {!ticket.acknowledgedAt && (
                  <Button
                    className="w-full mt-3 bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                    size="sm"
                    onClick={() => onAcknowledge(ticket.id)}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" aria-hidden="true" /> Acknowledge
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Assign Contractor */}
          {ticket.status !== 'resolved' && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Users className="w-4 h-4" aria-hidden="true" /> Assign Contractor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Select value={assignContractorId} onValueChange={setAssignContractorId}>
                  <SelectTrigger><SelectValue placeholder="Select contractor..." /></SelectTrigger>
                  <SelectContent>
                    {contractors.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.specialty ? `(${c.specialty})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  className="w-full bg-[var(--kau-green)] hover:bg-[var(--kau-green-light)] text-white"
                  size="sm"
                  disabled={!assignContractorId}
                  onClick={() => { onAssign(ticket.id, assignContractorId); setAssignContractorId(''); }}
                >
                  <Send className="w-4 h-4 mr-1" aria-hidden="true" /> Assign & Notify
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Status Update */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-1">
                <ArrowUp className="w-4 h-4" aria-hidden="true" /> Update Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {['open', 'assigned', 'in_progress', 'resolved', 'escalated'].map(s => {
                  const isDestructive = s === 'resolved' || s === 'escalated';
                  return isDestructive && ticket.status !== s ? (
                    <AlertDialog key={s}>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant={ticket.status === s ? 'default' : 'outline'}
                          size="sm"
                          className={`text-xs capitalize ${s === 'resolved' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300' : 'border-red-300 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300'}`}
                          disabled={ticket.status === s}
                          aria-label={`Change status to ${s.replace('_', ' ')} (requires confirmation)`}
                        >
                          {s.replace('_', ' ')}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {s === 'resolved' ? 'Resolve this ticket?' : 'Escalate this ticket?'}
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {s === 'resolved'
                              ? 'This will mark the ticket as resolved and stop all SLA timers. This action cannot be easily undone.'
                              : 'Escalating this ticket will trigger additional notifications to senior management. This should only be done if the issue requires higher-level attention.'}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className={s === 'resolved' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}
                            onClick={() => onStatusUpdate(ticket.id, s)}
                          >
                            {s === 'resolved' ? 'Yes, Resolve' : 'Yes, Escalate'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <Button
                      key={s}
                      variant={ticket.status === s ? 'default' : 'outline'}
                      size="sm"
                      className={`text-xs capitalize ${ticket.status === s ? 'bg-[var(--kau-green)] text-white' : ''}`}
                      disabled={ticket.status === s}
                      onClick={() => onStatusUpdate(ticket.id, s)}
                      aria-label={`Set status to ${s.replace('_', ' ')}`}
                    >
                      {s.replace('_', ' ')}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Notifications Log */}
          {ticket.notifications && ticket.notifications.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Bell className="w-4 h-4" aria-hidden="true" /> Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-48">
                  <div className="space-y-2">
                    {ticket.notifications.map(n => (
                      <div key={n.id} className="flex items-center gap-2 text-xs p-2 rounded bg-muted/50">
                        <Badge variant={n.status === 'sent' ? 'default' : n.status === 'failed' ? 'destructive' : 'secondary'} className="text-xs">
                          {n.status}
                        </Badge>
                        <span className="capitalize">{n.channel}</span>
                        <span className="text-muted-foreground ml-auto">{formatTimeAgo(n.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// Database icon for seed button
function Database({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}
