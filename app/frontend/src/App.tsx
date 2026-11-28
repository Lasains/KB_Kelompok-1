import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { StudentPortalView } from './views/StudentPortalView';
import { DashboardView } from './views/DashboardView';
import { PredictionView } from './views/PredictionView';
import { VisualizationView } from './views/VisualizationView';
import { TrainingHistoryView } from './views/TrainingHistoryView';
import { DatasetView } from './views/DatasetView';
import { SettingsView } from './views/SettingsView';
import { ModelState, DataPoint, EpochHistory, TrainConfig } from './types/perceptron';
import { fetchDataset, fetchModelState, trainModel, DEFAULT_SAMPLES } from './lib/api';

export function App() {
  const [currentMode, setCurrentMode] = useState<'student' | 'lab'>('student');
  const [activeTab, setActiveTab] = useState<string>('student_portal');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem('scholar_auth') === 'true';
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const [dataset, setDataset] = useState<DataPoint[]>(DEFAULT_SAMPLES);
  const [modelState, setModelState] = useState<ModelState>({
    w1: 0.21433,
    w2: -0.35263,
    bias: -0.1,
    threshold: 0.0,
    learning_rate: 0.1,
    max_epochs: 50,
    train_accuracy: 100.0,
    test_accuracy: 100.0,
    converged: true,
    total_epochs: 1,
    n_samples: 0
  });
  const [history, setHistory] = useState<EpochHistory[]>([
    {
      epoch: 0,
      w1: 0.0,
      w2: 0.0,
      bias: 0.0,
      train_accuracy: 45.0,
      total_errors: 22,
      converged: false
    },
    {
      epoch: 1,
      w1: 0.21433,
      w2: -0.35263,
      bias: -0.1,
      train_accuracy: 100.0,
      total_errors: 0,
      converged: true
    }
  ]);

  // Load backend data on startup
  useEffect(() => {
    async function initData() {
      const ds = await fetchDataset();
      setDataset(ds);
      const state = await fetchModelState();
      setModelState(state);
    }
    initData();
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    sessionStorage.setItem('scholar_auth', 'true');
    setCurrentMode('lab');
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('scholar_auth');
    setCurrentMode('student');
    setActiveTab('student_portal');
  };

  const handleRetrain = async (config: TrainConfig) => {
    const res = await trainModel(config);
    setModelState({
      w1: res.final_w1,
      w2: res.final_w2,
      bias: res.final_bias,
      threshold: config.threshold,
      learning_rate: config.learning_rate,
      max_epochs: config.max_epochs,
      train_accuracy: res.train_accuracy,
      test_accuracy: res.test_accuracy,
      converged: res.converged,
      total_epochs: res.total_epochs,
      n_samples: modelState.n_samples
    });
    setHistory(res.history);
  };

  const handleQuickTrain = () => {
    handleRetrain({
      learning_rate: modelState.learning_rate || 0.1,
      max_epochs: modelState.max_epochs || 50,
      initial_w1: 0.0,
      initial_w2: 0.0,
      initial_bias: 0.0,
      threshold: modelState.threshold || 0.0
    });
  };

  return (
    <div className="min-h-screen bg-background flex font-sans text-on-surface">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        modelState={modelState}
        isLoggedIn={isLoggedIn}
        currentMode={currentMode}
        setCurrentMode={(mode) => {
          if (mode === 'lab' && !isLoggedIn) {
            setIsLoginModalOpen(true);
          } else {
            setCurrentMode(mode);
            setActiveTab(mode === 'student' ? 'student_portal' : 'dashboard');
          }
        }}
        onRequestLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          modelState={modelState}
          currentMode={currentMode}
          isLoggedIn={isLoggedIn}
          onRequestLogin={() => setIsLoginModalOpen(true)}
          onLogout={handleLogout}
          onQuickTrain={handleQuickTrain}
        />

        <main className="flex-1 p-space-md md:p-space-lg max-w-[1500px] w-full mx-auto">
          {/* Mode Mahasiswa (Student-Centric Portal) */}
          {currentMode === 'student' && (
            <StudentPortalView
              modelState={modelState}
              onRequestOpenLogin={() => setIsLoginModalOpen(true)}
            />
          )}

          {/* Mode Lab Panitia (Full Stitch Suite for Committee/Auditors) */}
          {currentMode === 'lab' && (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  modelState={modelState}
                  dataset={dataset}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'prediction' && (
                <PredictionView modelState={modelState} />
              )}

              {activeTab === 'visualization' && (
                <VisualizationView
                  modelState={modelState}
                  dataset={dataset}
                  history={history}
                />
              )}

              {activeTab === 'training' && (
                <TrainingHistoryView
                  modelState={modelState}
                  history={history}
                />
              )}

              {activeTab === 'dataset' && (
                <DatasetView
                  dataset={dataset}
                  onUploadCsvSuccess={(newData) => setDataset(newData)}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  modelState={modelState}
                  onRetrain={handleRetrain}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Committee Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
