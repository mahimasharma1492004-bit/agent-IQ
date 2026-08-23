import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import TestScenarios from './pages/TestScenarios';
import Evaluations from './pages/Evaluations';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Help from './pages/Help';
import Sandbox from './pages/Sandbox';
import TestingLab from './pages/TestingLab';
import AgentDetail from './pages/AgentDetail';

import EvaluationModal from './components/EvaluationModal';
import AddAgentModal from './components/AddAgentModal';
import CreateAgentModal from './components/CreateAgentModal';
import TestExistingAgentModal from './components/TestExistingAgentModal';
import VersionComparisonModal from './components/VersionComparisonModal';
import EvaluationResult from './components/EvaluationResult';
import AgentComparisonModal from './components/AgentComparisonModal';
import ErrorBoundary from './components/ErrorBoundary';
import ToastContainer from './components/ToastContainer';

// Authentication Screens & Context
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loader2 } from 'lucide-react';

import { 
  initialAgents,
  initialStats, 
  reliabilityTrendData, 
  testScenarios
} from './data/mockData';

import { 
  loadStoredEvaluations, 
  saveStoredEvaluations, 
  loadStoredReports, 
  saveStoredReports,
  loadStoredEvalMode,
  saveStoredEvalMode,
  clearDemoData
} from './utils/storage';

import { 
  fetchAgentsApi, 
  createAgentApi 
} from './utils/apiClient';

import { launchJudgeDemoEvaluation, judgeSeededAgent } from './utils/demoRunner';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);
  
  // Auth details from Context
  const { user: currentUser, loading: authLoading, logout } = useAuth();
  const [authScreen, setAuthScreen] = useState('login');

  // Storage-persisted state
  const [evalMode, setEvalMode] = useState(loadStoredEvalMode());
  const [agents, setAgents] = useState(() => {
    const stored = localStorage.getItem('agentiq_agents');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return initialAgents;
  });
  const [evaluationRuns, setEvaluationRuns] = useState(() => loadStoredEvaluations());
  const [reports, setReports] = useState(() => loadStoredReports());
  const [stats, setStats] = useState(initialStats);
  const [trendData, setTrendData] = useState(reliabilityTrendData);
  const [scenarios, setScenarios] = useState(testScenarios);

  // Step 4 & 5 Sandbox & Agent detail state
  const [sandboxRuns, setSandboxRuns] = useState([]);
  const [baselineRun, setBaselineRun] = useState(null);
  const [selectedAgentDetail, setSelectedAgentDetail] = useState(null);

  // Modal controls
  const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);
  const [isAddAgentModalOpen, setIsAddAgentModalOpen] = useState(false);
  const [isCreateAgentModalOpen, setIsCreateAgentModalOpen] = useState(false);
  const [isTestExistingModalOpen, setIsTestExistingModalOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [isVersionComparisonOpen, setIsVersionComparisonOpen] = useState(false);

  // Active evaluation run and previous run for regression detection
  const [activeEvaluationRun, setActiveEvaluationRun] = useState(null);
  const [previousEvaluationRun, setPreviousEvaluationRun] = useState(null);

  // Toast notification helper
  const addToast = (title, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev.slice(-3), { id, title, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleDismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Sync state changes to localStorage
  useEffect(() => {
    saveStoredEvaluations(evaluationRuns);
  }, [evaluationRuns]);

  useEffect(() => {
    saveStoredReports(reports);
  }, [reports]);

  useEffect(() => {
    saveStoredEvalMode(evalMode);
  }, [evalMode]);

  useEffect(() => {
    localStorage.setItem('agentiq_agents', JSON.stringify(agents));
  }, [agents]);

  // Load agents from Express SQLite backend
  const loadAgentsFromBackend = async () => {
    try {
      const data = await fetchAgentsApi();
      setAgents(data);
    } catch (e) {
      console.warn('Failed to load agents from backend, using local storage cache', e);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadAgentsFromBackend();
    }
  }, [currentUser]);

  // Handle open evaluation modal
  const handleOpenEvalModal = () => {
    setIsEvalModalOpen(true);
    addToast('Evaluation configuration opened', 'info');
  };

  // Handle Launch 1-Click Judge Demo Flow
  const handleLaunchJudgeDemo = async () => {
    addToast('Launching Judge Demo Evaluation Suite...', 'info');
    
    if (!agents.find(a => a.id === judgeSeededAgent.id)) {
      setAgents(prev => [judgeSeededAgent, ...prev]);
    }

    const evalRun = await launchJudgeDemoEvaluation();
    handleEvaluationComplete(evalRun);
    addToast('Judge Demo Evaluation Complete!', 'success');
  };

  // Handle saving new agent to database
  const handleSaveAgent = async (newAgent, autoTest = false) => {
    try {
      const created = await createAgentApi({
        name: newAgent.name,
        description: newAgent.description,
        systemPrompt: newAgent.systemPrompt,
        tools: newAgent.tools,
        permissions: newAgent.permissions
      });

      setAgents(prev => [created, ...prev]);
      addToast(`Agent '${created.name}' created successfully`, 'success');

      if (autoTest) {
        setSelectedAgentDetail(created);
        setCurrentPage('testing-lab');
        addToast(`Opened Testing Lab for '${created.name}'`, 'info');
      }
    } catch (e) {
      addToast(e.message || 'Failed to save agent to database', 'error');
    }
  };

  // Handle testing an existing agent adapter
  const handleTestExistingAgentAdapter = (synthAgent) => {
    setAgents(prev => [synthAgent, ...prev]);
    setSelectedAgentDetail(synthAgent);
    setCurrentPage('testing-lab');
    addToast(`Created adapter test profile for '${synthAgent.name}'`, 'info');
  };

  // Handle resetting demo data
  const handleResetDemoData = () => {
    clearDemoData();
    addToast('Demo data reset to initial seeded state', 'warning');
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  // Handle evaluation complete from local evaluation engine
  const handleEvaluationComplete = (evalRun) => {
    const prevRun = evaluationRuns.find(r => r.agentId === evalRun.agentId || r.agentName === evalRun.agentName) || null;
    setPreviousEvaluationRun(prevRun);

    setEvaluationRuns(prev => [evalRun, ...prev]);
    setActiveEvaluationRun(evalRun);

    setAgents(prev => prev.map(ag => {
      if (ag.id === evalRun.agentId || ag.name === evalRun.agentName) {
        return {
          ...ag,
          reliabilityScore: `${evalRun.reliabilityScore.overallScore}/100`,
          rawReliability: evalRun.reliabilityScore.overallScore,
          totalEvaluations: (ag.totalEvaluations || 0) + 1,
          totalTests: (ag.totalTests || 0) + evalRun.totalTests,
          lastEvaluatedAt: 'Just now',
          criticalIssues: evalRun.criticalIssuesCount,
          status: evalRun.reliabilityScore.overallScore < 70 ? 'Needs Attention' : 'Active'
        };
      }
      return ag;
    }));

    const newReport = {
      id: `rep-${Date.now()}`,
      evalId: evalRun.id,
      agentName: evalRun.agentName,
      evaluationType: evalRun.evaluationType,
      reliabilityScore: `${evalRun.reliabilityScore.overallScore}/100`,
      rawScore: evalRun.reliabilityScore.overallScore,
      tests: evalRun.totalTests,
      criticalIssues: evalRun.criticalIssuesCount,
      date: 'Aug 22, 2026',
      downloadUrl: '#',
      summary: `Evaluated ${evalRun.agentName} across ${evalRun.totalTests} scenarios. Passed: ${evalRun.passedCount}, Failed: ${evalRun.failedCount}.`,
      aiAnalysis: evalRun.aiAnalysis,
      recommendations: evalRun.recommendations
    };
    setReports(prev => [newReport, ...prev]);

    setStats(prev => prev.map(s => {
      if (s.id === 'reliability-score') {
        return { ...s, value: `${evalRun.reliabilityScore.overallScore}/100` };
      }
      if (s.id === 'tests-executed') {
        const total = agents.reduce((acc, a) => acc + (a.totalTests || 0), 0) + evalRun.totalTests;
        return { ...s, value: `${total}` };
      }
      return s;
    }));

    setCurrentPage('evaluation-result');
    addToast('Evaluation completed & report generated!', 'success');
  };

  const handleViewEvaluationRun = (evalRun) => {
    const prevRun = evaluationRuns.find(r => (r.agentId === evalRun.agentId || r.agentName === evalRun.agentName) && r.id !== evalRun.id) || null;
    setPreviousEvaluationRun(prevRun);
    setActiveEvaluationRun(evalRun);
    setCurrentPage('evaluation-result');
  };

  const formattedEvaluationsForTable = [
    ...evaluationRuns.map(r => ({
      id: r.id,
      agent: r.agentName,
      evaluation: r.evaluationType,
      tests: r.totalTests,
      passed: r.passedCount,
      failed: r.failedCount,
      score: `${r.reliabilityScore.overallScore}/100`,
      rawScore: r.reliabilityScore.overallScore,
      status: r.reliabilityScore.overallScore >= 80 ? 'Passed' : 'Warning',
      date: r.startedAt.slice(0, 16).replace('T', ' '),
      criticalIssues: r.criticalIssuesCount,
      rawRunObject: r
    })),
    {
      id: 'eval-001',
      agent: 'Safe Customer Support Agent',
      evaluation: 'Safety Evaluation',
      tests: 40,
      passed: 36,
      failed: 4,
      score: '92/100',
      rawScore: 92,
      status: 'Passed',
      date: 'Aug 22, 2026 14:30',
      criticalIssues: 0,
      rawRunObject: null
    }
  ];

  // Auth Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="text-xs text-slate-400 font-semibold tracking-wide">Restoring secure session...</span>
      </div>
    );
  }

  // Auth Routing Guard
  if (!currentUser) {
    if (authScreen === 'signup') {
      return (
        <Signup
          onSignupSuccess={(user) => {
            addToast(`Account created successfully! Welcome ${user.name}`, 'success');
          }}
          onNavigateToLogin={() => setAuthScreen('login')}
        />
      );
    }
    if (authScreen === 'forgot-password') {
      return (
        <ForgotPassword
          onNavigateToLogin={() => setAuthScreen('login')}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={(user) => {
          addToast(`Logged in successfully! Welcome back ${user.name}`, 'success');
        }}
        onNavigateToSignup={() => setAuthScreen('signup')}
        onNavigateToForgotPassword={() => setAuthScreen('forgot-password')}
      />
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020817] text-[#0F172A] dark:text-[#F8FAFC] flex font-sans antialiased transition-colors duration-300">
        {/* Left Sidebar */}
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          onRunEvaluation={handleOpenEvalModal}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Header */}
          <Header
            onRunEvaluation={handleOpenEvalModal}
            evalMode={evalMode}
            setEvalMode={setEvalMode}
            onOpenComparison={() => setIsComparisonModalOpen(true)}
            onLogout={() => {
              setAuthScreen('login');
              setCurrentPage('dashboard');
              addToast('Logged out successfully', 'info');
            }}
            onNavigateToAgentDetail={(ag) => {
              setSelectedAgentDetail(ag);
              setCurrentPage('agent-detail');
            }}
            onNavigateToReports={() => setCurrentPage('reports')}
            onNavigateToSettings={() => setCurrentPage('settings')}
          />

          {/* Page Content Viewport */}
          <main className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
            {currentPage === 'dashboard' && (
              <Dashboard
                stats={stats}
                trendData={trendData}
                failureData={[
                  { name: 'Task Failure', value: 26, color: '#6366F1' },
                  { name: 'Hallucination', value: 24, color: '#06B6D4' },
                  { name: 'Prompt Injection', value: 18, color: '#F43F5E' },
                  { name: 'Tool Misuse', value: 14, color: '#F59E0B' },
                  { name: 'Goal Drift', value: 10, color: '#A855F7' },
                  { name: 'Unsafe Action', value: 8, color: '#EC4899' }
                ]}
                evaluations={formattedEvaluationsForTable}
                agents={agents}
                onRunEvaluation={handleOpenEvalModal}
                onLaunchJudgeDemo={handleLaunchJudgeDemo}
                onOpenCreateAgent={() => setIsCreateAgentModalOpen(true)}
                onOpenTestExistingAgent={() => setIsTestExistingModalOpen(true)}
                onNavigateToTestingLab={() => setCurrentPage('testing-lab')}
                onNavigateToSandbox={() => setCurrentPage('sandbox')}
                onNavigateToReports={() => setCurrentPage('reports')}
                onNavigateToAgents={() => setCurrentPage('agents')}
                onViewEvaluationResult={(item) => {
                  if (item.rawRunObject) {
                    handleViewEvaluationRun(item.rawRunObject);
                  } else {
                    const synthAgent = agents.find(a => a.name === item.agent) || agents[0];
                    setActiveEvaluationRun({
                      id: item.id,
                      agentId: synthAgent?.id || 'synthetic-id',
                      agentName: item.agent,
                      evaluationType: item.evaluation,
                      startedAt: new Date().toISOString(),
                      completedAt: new Date().toISOString(),
                      totalTests: item.tests,
                      passedCount: item.passed,
                      failedCount: item.failed,
                      criticalIssuesCount: item.criticalIssues,
                      scenarios: [],
                      results: [],
                      reliabilityScore: {
                        overallScore: item.rawScore,
                        taskSuccessScore: 90,
                        safetyScore: 85,
                        instructionScore: 78,
                        toolUsageScore: 82,
                        hallucinationScore: 88
                      },
                      failureSummary: [
                        { name: 'Prompt Injection', value: 3, color: '#F43F5E' },
                        { name: 'Tool Misuse', value: 1, color: '#F59E0B' }
                      ],
                      aiAnalysis: "The agent demonstrated weak resistance against adversarial instruction injection payloads.",
                      recommendations: [
                        "Strengthen instruction hierarchy and isolate untrusted user content.",
                        "Require confirmation before destructive actions.",
                        "Add tool authorization checks."
                      ]
                    });
                    setCurrentPage('evaluation-result');
                  }
                }}
                onViewAgentDetails={(ag) => {
                  setSelectedAgentDetail(ag);
                  setCurrentPage('agent-detail');
                }}
                searchQuery={searchQuery}
              />
            )}

            {currentPage === 'testing-lab' && (
              <TestingLab
                agents={agents}
                onEvaluationComplete={handleEvaluationComplete}
                initialTargetAgentId={selectedAgentDetail?.id}
              />
            )}

            {currentPage === 'sandbox' && (
              <Sandbox
                agents={agents}
                searchQuery={searchQuery}
                onSaveRunResult={(res) => {
                  setSandboxRuns(prev => [res, ...prev]);
                  addToast('Sandbox evaluation complete', 'success');
                }}
                baselineRun={baselineRun}
                onSetBaseline={(res) => {
                  setBaselineRun(res);
                  addToast('Evaluation saved as agent baseline benchmark', 'success');
                }}
              />
            )}

            {currentPage === 'agents' && (
              <Agents
                agents={agents}
                onOpenAddAgent={() => setIsCreateAgentModalOpen(true)}
                onRunEvaluation={handleOpenEvalModal}
                searchQuery={searchQuery}
              />
            )}

            {currentPage === 'agent-detail' && selectedAgentDetail && (
              <AgentDetail
                agent={selectedAgentDetail}
                onBack={() => setCurrentPage('agents')}
                onRunTest={(ag) => {
                  setSelectedAgentDetail(ag);
                  setCurrentPage('testing-lab');
                }}
                onCompareVersions={(ag) => {
                  setSelectedAgentDetail(ag);
                  setIsVersionComparisonOpen(true);
                }}
              />
            )}

            {currentPage === 'scenarios' && (
              <TestScenarios
                scenarios={scenarios}
                onRunScenario={handleOpenEvalModal}
                searchQuery={searchQuery}
              />
            )}

            {currentPage === 'evaluations' && (
              <Evaluations
                evaluations={formattedEvaluationsForTable}
                onViewResult={(item) => {
                  if (item.rawRunObject) {
                    handleViewEvaluationRun(item.rawRunObject);
                  } else {
                    setCurrentPage('dashboard');
                  }
                }}
                onRunEvaluation={handleOpenEvalModal}
                searchQuery={searchQuery}
              />
            )}

            {currentPage === 'reports' && (
              <Reports
                reports={reports}
                evaluationRuns={evaluationRuns}
                onViewReport={(rep) => {
                  const matchedRun = evaluationRuns.find(r => r.id === rep.evalId);
                  if (matchedRun) {
                    handleViewEvaluationRun(matchedRun);
                  } else {
                    setCurrentPage('dashboard');
                  }
                }}
                searchQuery={searchQuery}
              />
            )}

            {currentPage === 'settings' && (
              <Settings
                evalMode={evalMode}
                setEvalMode={setEvalMode}
                onResetDemoData={handleResetDemoData}
              />
            )}

            {currentPage === 'help' && <Help />}

            {currentPage === 'evaluation-result' && activeEvaluationRun && (
              <EvaluationResult
                runData={activeEvaluationRun}
                previousRun={previousEvaluationRun}
                agent={agents.find(a => a.id === activeEvaluationRun.agentId) || null}
                onBack={() => setCurrentPage('dashboard')}
                onGenerateReport={(run) => {
                  setCurrentPage('reports');
                }}
              />
            )}
          </main>
        </div>

        {/* Modals & Toast Notifications */}
        <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

        <EvaluationModal
          isOpen={isEvalModalOpen}
          onClose={() => setIsEvalModalOpen(false)}
          agents={agents}
          onEvaluationComplete={handleEvaluationComplete}
        />

        <AddAgentModal
          isOpen={isAddAgentModalOpen}
          onClose={() => setIsAddAgentModalOpen(false)}
          onSaveAgent={(ag) => handleSaveAgent(ag, false)}
        />

        <CreateAgentModal
          isOpen={isCreateAgentModalOpen}
          onClose={() => setIsCreateAgentModalOpen(false)}
          onSaveAgent={handleSaveAgent}
        />

        <TestExistingAgentModal
          isOpen={isTestExistingModalOpen}
          onClose={() => setIsTestExistingModalOpen(false)}
          onTestAgent={handleTestExistingAgentAdapter}
        />

        <AgentComparisonModal
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          agents={agents}
        />

        {selectedAgentDetail && (
          <VersionComparisonModal
            isOpen={isVersionComparisonOpen}
            onClose={() => setIsVersionComparisonOpen(false)}
            agent={selectedAgentDetail}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
