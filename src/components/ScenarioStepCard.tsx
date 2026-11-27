import React from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { ARCH_NODES } from '../data/architectureData';
import { CrudScenario, ScenarioStep } from '../types';
import { CodeBlock } from './CodeBlock';
import { NODE_ICONS } from './nodeIcons';

interface ScenarioStepCardProps {
  scenario: CrudScenario;
  step: ScenarioStep;
  stepIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onClose: () => void;
  onJumpToStep: (idx: number) => void;
}

export const ScenarioStepCard: React.FC<ScenarioStepCardProps> = ({
  scenario,
  step,
  stepIndex,
  onPrev,
  onNext,
  onReplay,
  onClose,
  onJumpToStep,
}) => {
  const totalSteps = scenario.steps.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const focusNode = ARCH_NODES.find((n) => n.id === step.focusNode)!;
  const FocusIcon = NODE_ICONS[step.focusNode];

  return (
    <motion.aside
      key={`${scenario.id}-${step.stepNumber}`}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.98 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full min-[840px]:w-[510px] lg:w-[590px] xl:w-[650px] 2xl:w-[700px] max-h-[54vh] min-[840px]:max-h-[calc(100vh-7.5rem)] flex flex-col rounded-2xl border border-slate-700/90 bg-slate-900/95 backdrop-blur-xl text-slate-100 shadow-2xl overflow-hidden"
    >
      {/* Top Progress Strip */}
      <div className="h-1.5 w-full bg-slate-800">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${((stepIndex + 1) / totalSteps) * 100}%`,
            backgroundColor: scenario.accentColor,
          }}
        />
      </div>

      {/* Header */}
      <div
        className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0"
        style={{
          background: `linear-gradient(135deg, ${scenario.accentColor}22 0%, rgba(15,23,42,0.96) 70%)`,
        }}
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            style={{
              backgroundColor: scenario.accentColor,
            }}
            className="px-2.5 py-0.5 rounded-md text-xs font-extrabold text-slate-950 tracking-wide"
          >
            {scenario.label}
          </span>
          <span className="text-xs font-semibold text-slate-300">
            Étape {step.stepNumber} / {totalSteps}
          </span>
          <span className="text-slate-600">•</span>
          <span
            style={{
              backgroundColor: `${focusNode.color}20`,
              borderColor: `${focusNode.color}55`,
              color: focusNode.color,
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold"
          >
            <FocusIcon className="w-3.5 h-3.5" />
            <span>Zoom : {focusNode.label}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-colors cursor-pointer shrink-0"
          title="Quitter le mode scénario (Échap)"
        >
          <X className="w-3.5 h-3.5" />
          <span>Quitter</span>
        </button>
      </div>

      {/* Step Body */}
      <div className="p-5 overflow-y-auto space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
            {step.stepNumber}. {step.title}
          </h2>
          <p className="mt-2 text-sm text-slate-200 leading-relaxed">
            {step.explanation}
          </p>
        </div>

        {/* Key Takeaway Banner */}
        <div
          style={{
            backgroundColor: `${scenario.accentColor}14`,
            borderColor: `${scenario.accentColor}40`,
          }}
          className="flex items-start gap-2.5 p-3 rounded-xl border"
        >
          <Sparkles
            className="w-4 h-4 shrink-0 mt-0.5"
            style={{ color: scenario.accentColor }}
          />
          <p className="text-xs text-slate-100 leading-relaxed">
            <span
              className="font-bold mr-1"
              style={{ color: scenario.accentColor }}
            >
              À retenir :
            </span>
            {step.keyTakeaway}
          </p>
        </div>

        {/* Concrete Code Example */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Exemple de code concret
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {scenario.sqlKeyword}
            </span>
          </div>
          <CodeBlock
            filename={step.codeExample.filename}
            language={step.codeExample.language}
            code={step.codeExample.code}
            highlightLines={step.codeExample.highlightLines}
            maxHeight="max-h-[360px]"
          />
        </div>
      </div>

      {/* Interactive Presentation Footer Controls */}
      <div className="px-5 py-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            isFirst
              ? 'opacity-40 cursor-not-allowed bg-slate-900 border-slate-800 text-slate-500'
              : 'cursor-pointer bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Précédent</span>
        </button>

        {/* Clickable Step Dots */}
        <div className="flex items-center gap-1.5">
          {scenario.steps.map((s, idx) => {
            const active = idx === stepIndex;
            const done = idx < stepIndex;
            return (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => onJumpToStep(idx)}
                style={{
                  backgroundColor: active
                    ? scenario.accentColor
                    : done
                      ? `${scenario.accentColor}66`
                      : undefined,
                }}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  active ? 'w-7' : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Aller à l'étape ${s.stepNumber} : ${s.title}`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors cursor-pointer"
            title="Rejouer depuis l'étape 1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rejouer</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              style={{ backgroundColor: scenario.accentColor }}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-950 hover:brightness-110 transition-all shadow-md cursor-pointer"
            >
              <span>Suivant</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition-all shadow-md cursor-pointer"
            >
              <span>Terminer</span>
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  );
};
