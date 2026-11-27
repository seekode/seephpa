import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderTree,
  Maximize2,
  Moon,
  Pencil,
  Play,
  PlusCircle,
  RotateCcw,
  Sun,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ARCH_NODES } from './data/architectureData';
import { CRUD_SCENARIOS } from './data/scenariosData';
import { NodeId, ScenarioType } from './types';
import { ArchitectureCanvas } from './components/ArchitectureCanvas';
import { NodeDetailPanel } from './components/NodeDetailPanel';
import { ScenarioStepCard } from './components/ScenarioStepCard';
import { RepoTreeModal } from './components/RepoTreeModal';
import { HelloKittyHead } from './components/HelloKittyArt';

const SCENARIO_ICONS: Record<ScenarioType, React.FC<{ className?: string }>> = {
  CREATE: PlusCircle,
  READ: Eye,
  UPDATE: Pencil,
  DELETE: Trash2,
};

// Keep button order matching standard CRUD: CREATE, READ, UPDATE, DELETE
const SCENARIO_ORDER: ScenarioType[] = ['CREATE', 'READ', 'UPDATE', 'DELETE'];

const HK_STORAGE_KEY = 'seephpa_hk_mode';

function resolveKittyModeFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage.getItem(HK_STORAGE_KEY) === '1';
    const normalizedPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (normalizedPath === '/hk') {
      const next = !stored;
      window.localStorage.setItem(HK_STORAGE_KEY, next ? '1' : '0');
      window.history.replaceState(null, '', '/');
      return next;
    }
    return stored;
  } catch {
    return false;
  }
}

const INITIAL_KITTY_MODE = resolveKittyModeFromUrl();

export const App: React.FC = () => {
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<ScenarioType | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isLightMode, setIsLightMode] = useState<boolean>(false);
  const [isKittyMode] = useState<boolean>(INITIAL_KITTY_MODE);
  const [showRepoModal, setShowRepoModal] = useState<boolean>(false);
  const [manualZoomOffset, setManualZoomOffset] = useState<number>(0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const scenariosById = useMemo(() => {
    return CRUD_SCENARIOS.reduce(
      (acc, sc) => {
        acc[sc.id] = sc;
        return acc;
      },
      {} as Record<ScenarioType, (typeof CRUD_SCENARIOS)[number]>
    );
  }, []);

  const activeScenario = activeScenarioId ? scenariosById[activeScenarioId] : null;
  const activeStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;

  const selectedNode = useMemo(
    () => ARCH_NODES.find((n) => n.id === selectedNodeId) ?? null,
    [selectedNodeId]
  );

  const resetCameraAdjustments = useCallback(() => {
    setManualZoomOffset(0);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  const handleSelectNode = useCallback(
    (nodeId: NodeId) => {
      // Clicking a bubble switches to node exploration (or toggles back if clicking same node when not in scenario)
      if (activeScenarioId) {
        setActiveScenarioId(null);
        setStepIndex(0);
      }
      resetCameraAdjustments();
      setSelectedNodeId((prev) => (prev === nodeId && !activeScenarioId ? null : nodeId));
    },
    [activeScenarioId, resetCameraAdjustments]
  );

  const handleStartScenario = useCallback(
    (type: ScenarioType) => {
      setSelectedNodeId(null);
      resetCameraAdjustments();
      if (activeScenarioId === type) {
        // Clicking the already active scenario restarts or exits? Let's replay from step 1 if past step 1, or exit if on step 1
        setStepIndex(0);
      } else {
        setActiveScenarioId(type);
        setStepIndex(0);
      }
    },
    [activeScenarioId, resetCameraAdjustments]
  );

  const handleExitAll = useCallback(() => {
    setSelectedNodeId(null);
    setActiveScenarioId(null);
    setStepIndex(0);
    resetCameraAdjustments();
  }, [resetCameraAdjustments]);

  const handleCanvasBackgroundClick = useCallback(() => {
    // In node inspection mode, clicking empty canvas returns to overview
    if (selectedNodeId) {
      setSelectedNodeId(null);
      resetCameraAdjustments();
    }
  }, [selectedNodeId, resetCameraAdjustments]);

  const handleNextStep = useCallback(() => {
    if (!activeScenario) return;
    resetCameraAdjustments();
    setStepIndex((i) => Math.min(activeScenario.steps.length - 1, i + 1));
  }, [activeScenario, resetCameraAdjustments]);

  const handlePrevStep = useCallback(() => {
    if (!activeScenario) return;
    resetCameraAdjustments();
    setStepIndex((i) => Math.max(0, i - 1));
  }, [activeScenario, resetCameraAdjustments]);

  const handleReplayScenario = useCallback(() => {
    resetCameraAdjustments();
    setStepIndex(0);
  }, [resetCameraAdjustments]);

  // Keyboard shortcuts for classroom / presentation comfort
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showRepoModal) {
          setShowRepoModal(false);
        } else {
          handleExitAll();
        }
      } else if (activeScenario && e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextStep();
      } else if (activeScenario && e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScenario, showRepoModal, handleExitAll, handleNextStep, handlePrevStep]);

  return (
    <div
      data-theme={isKittyMode ? 'kitty' : isLightMode ? 'light' : 'dark'}
      className={`h-screen w-screen flex flex-col overflow-hidden transition-colors duration-300 ${
        isKittyMode
          ? 'bg-pink-50 text-pink-950'
          : isLightMode
            ? 'bg-slate-50 text-slate-900'
            : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Navigation & CRUD Scenario Bar */}
      <header
        className={`z-30 px-4 lg:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 transition-colors ${
          isKittyMode
            ? 'bg-gradient-to-r from-pink-200 via-pink-100 to-rose-200 border-b-2 border-pink-400 shadow-sm'
            : isLightMode
              ? 'bg-white/95 border-slate-200 shadow-xs'
              : 'bg-slate-900/95 border-slate-800/90 backdrop-blur-md'
        }`}
      >
        {/* Brand / Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExitAll}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isKittyMode
                ? 'bg-white border-2 border-pink-400 hover:bg-pink-50 shadow-sm'
                : 'bg-indigo-500/15 border-indigo-500/35 text-indigo-400 hover:bg-indigo-500/25'
            }`}
            title="Revenir à la vue d'ensemble"
          >
            {isKittyMode ? <HelloKittyHead className="w-8 h-7" /> : <BookOpen className="w-5 h-5" />}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1
                className={`text-sm sm:text-base font-extrabold tracking-tight ${
                  isKittyMode ? 'text-pink-950' : isLightMode ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isKittyMode ? 'Hello Kitty PHP MVC 🎀' : 'Architecture PHP MVC'}
              </h1>
              <span
                className={`hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded-md border ${
                  isKittyMode
                    ? 'bg-rose-500 text-white border-rose-600 font-bold shadow-xs'
                    : 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
                }`}
              >
                {isKittyMode ? 'Kawaii Edition 💗' : 'seekode/training-skeleton'}
              </span>
            </div>
            <p
              className={`text-[11px] hidden md:block ${
                isKittyMode ? 'text-pink-700/80' : isLightMode ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              Visualisez le cycle d’une requête HTTP et le rôle de chaque couche PHP / SQL
            </p>
          </div>
        </div>

        {/* 4 CRUD Animated Scenario Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span
            className={`hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold mr-1 ${
              isLightMode ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-indigo-400" />
            <span>Scénarios animés :</span>
          </span>

          {SCENARIO_ORDER.map((type) => {
            const sc = scenariosById[type];
            const Icon = SCENARIO_ICONS[type];
            const isActive = activeScenarioId === type;

            return (
              <button
                key={type}
                type="button"
                onClick={() => handleStartScenario(type)}
                style={{
                  borderColor: isKittyMode
                    ? isActive
                      ? '#e11d48'
                      : '#f472b6'
                    : isActive
                      ? sc.accentColor
                      : undefined,
                  backgroundColor: isKittyMode
                    ? isActive
                      ? '#f43f5e'
                      : '#ffffff'
                    : isActive
                      ? `${sc.accentColor}22`
                      : undefined,
                  boxShadow: isActive
                    ? `0 0 0 2px ${isKittyMode ? 'rgba(244,63,94,0.35)' : `${sc.accentColor}40`}`
                    : undefined,
                }}
                className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  isKittyMode
                    ? isActive
                      ? 'text-white'
                      : 'text-pink-900 hover:bg-pink-50'
                    : isActive
                      ? isLightMode
                        ? 'text-slate-900'
                        : 'text-white'
                      : isLightMode
                        ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-300 text-slate-800'
                        : 'bg-slate-800/85 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title={`${sc.label} (${sc.frenchLabel}) — ${sc.description}`}
              >
                <span
                  style={{ color: isKittyMode ? (isActive ? '#ffffff' : '#f43f5e') : sc.accentColor }}
                  className="flex items-center"
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span>{sc.label}</span>
                <span
                  className={`hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isKittyMode
                      ? isActive
                        ? 'bg-rose-600/90 text-pink-50'
                        : 'bg-pink-100 text-pink-700'
                      : isLightMode
                        ? 'bg-white/90 text-slate-600'
                        : 'bg-slate-900/90 text-slate-400'
                  }`}
                >
                  {type === 'CREATE'
                    ? 'INSERT'
                    : type === 'READ'
                      ? 'SELECT'
                      : type === 'UPDATE'
                        ? 'UPDATE'
                        : 'DELETE'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRepoModal(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              isLightMode
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
            title="Voir l'arborescence des fichiers du dépôt training-skeleton"
          >
            <FolderTree className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Dossiers src/</span>
          </button>

          <button
            type="button"
            onClick={() => setIsLightMode((v) => !v)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isLightMode
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
            title={
              isLightMode
                ? 'Passer en thème sombre'
                : 'Passer en thème clair (idéal vidéoprojecteur)'
            }
          >
            {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Interactive Workspace */}
      <main className="relative flex-1 min-h-0 overflow-hidden">
        <ArchitectureCanvas
          selectedNodeId={selectedNodeId}
          activeStep={activeStep}
          scenarioAccentColor={isKittyMode ? '#ec4899' : activeScenario?.accentColor}
          isLightMode={isLightMode}
          isKittyMode={isKittyMode}
          manualZoomOffset={manualZoomOffset}
          onWheelZoom={(delta) =>
            setManualZoomOffset((z) => Math.max(-0.4, Math.min(0.7, z + delta)))
          }
          panOffset={panOffset}
          onPanChange={setPanOffset}
          onSelectNode={handleSelectNode}
          onCanvasBackgroundClick={handleCanvasBackgroundClick}
        />

        {/* Right Floating Panel: Either Node Description Sheet OR Scenario Step Card */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 min-[840px]:inset-x-auto min-[840px]:top-4 min-[840px]:right-4 min-[840px]:bottom-auto z-20 flex justify-end">
          <AnimatePresence mode="wait">
            {activeScenario && activeStep ? (
              <div key="scenario-card" className="pointer-events-auto w-full min-[840px]:w-auto">
                <ScenarioStepCard
                  scenario={activeScenario}
                  step={activeStep}
                  stepIndex={stepIndex}
                  onPrev={handlePrevStep}
                  onNext={handleNextStep}
                  onReplay={handleReplayScenario}
                  onClose={handleExitAll}
                  onJumpToStep={(idx) => {
                    resetCameraAdjustments();
                    setStepIndex(idx);
                  }}
                />
              </div>
            ) : selectedNode ? (
              <div key="node-panel" className="pointer-events-auto w-full min-[840px]:w-auto">
                <NodeDetailPanel
                  node={selectedNode}
                  onClose={handleExitAll}
                  onSelectNode={handleSelectNode}
                />
              </div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Bottom-Left Camera Controls & Contextual Status Bar */}
        <div className="pointer-events-none absolute left-4 bottom-4 z-10 hidden sm:flex items-center gap-2.5 flex-wrap">
          {/* Zoom Controls */}
          <div
            className={`pointer-events-auto inline-flex items-center rounded-xl border p-1 shadow-lg backdrop-blur-md ${
              isLightMode
                ? 'bg-white/90 border-slate-300 text-slate-700'
                : 'bg-slate-900/90 border-slate-700/80 text-slate-300'
            }`}
          >
            <button
              type="button"
              onClick={() => setManualZoomOffset((z) => Math.max(-0.35, z - 0.12))}
              className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              title="Dézoomer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetCameraAdjustments}
              className="px-2 py-1 text-[11px] font-semibold rounded-lg hover:bg-slate-500/15 cursor-pointer"
              title="Recadrer la caméra"
            >
              Recadrer
            </button>
            <button
              type="button"
              onClick={() => setManualZoomOffset((z) => Math.min(0.55, z + 0.12))}
              className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              title="Zoomer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Overview Return Button or Helper Hint */}
          {activeScenario && activeStep ? (
            <div
              className={`pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs shadow-lg backdrop-blur-md ${
                isLightMode
                  ? 'bg-white/95 border-slate-300 text-slate-800'
                  : 'bg-slate-900/90 border-slate-700/80 text-slate-200'
              }`}
            >
              <span
                style={{ backgroundColor: activeScenario.accentColor }}
                className="w-2 h-2 rounded-full"
              />
              <span className="font-bold">{activeScenario.label}</span>
              <span className="text-slate-500">•</span>
              <span>
                Étape {stepIndex + 1}/{activeScenario.steps.length}
              </span>
              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={stepIndex === 0}
                  className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-35 cursor-pointer"
                  title="Étape précédente (←)"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={stepIndex === activeScenario.steps.length - 1}
                  className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-35 cursor-pointer"
                  title="Étape suivante (→)"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleReplayScenario}
                  className="p-1 rounded hover:bg-slate-500/20 cursor-pointer"
                  title="Rejouer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleExitAll}
                  className="p-1 rounded hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                  title="Quitter le scénario (Échap)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : selectedNode ? (
            <button
              type="button"
              onClick={handleExitAll}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Revenir à la vue d’ensemble (Échap)</span>
            </button>
          ) : (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs backdrop-blur-md shadow-sm ${
                isLightMode
                  ? 'bg-white/90 border-slate-300 text-slate-600'
                  : 'bg-slate-900/85 border-slate-800 text-slate-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                Cliquez sur une <strong>bulle</strong> pour inspecter son rôle, ou lancez un parcours{' '}
                <strong>CREATE / READ / UPDATE / DELETE</strong>.
              </span>
            </div>
          )}
        </div>
      </main>

      {/* Repository Tree Modal */}
      <AnimatePresence>
        {showRepoModal && (
          <RepoTreeModal
            onClose={() => setShowRepoModal(false)}
            onSelectNode={handleSelectNode}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
