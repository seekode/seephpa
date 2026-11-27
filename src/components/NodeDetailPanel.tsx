import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import { ARCH_EDGES, ARCH_NODES } from '../data/architectureData';
import { ArchNode, NodeId } from '../types';
import { CodeBlock } from './CodeBlock';
import { NODE_ICONS } from './nodeIcons';

interface NodeDetailPanelProps {
  node: ArchNode;
  onClose: () => void;
  onSelectNode: (id: NodeId) => void;
}

export const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({
  node,
  onClose,
  onSelectNode,
}) => {
  const Icon = NODE_ICONS[node.id];

  const relatedEdges = ARCH_EDGES.filter(
    (e) => e.from === node.id || e.to === node.id
  );

  const getNodeLabel = (id: NodeId) =>
    ARCH_NODES.find((n) => n.id === id)?.label ?? id;

  return (
    <motion.aside
      key={node.id}
      initial={{ opacity: 0, x: 36, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 36, scale: 0.98 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="w-full min-[840px]:w-[520px] lg:w-[600px] xl:w-[670px] 2xl:w-[720px] max-h-[54vh] min-[840px]:max-h-[calc(100vh-7rem)] flex flex-col rounded-2xl border border-slate-700/80 bg-slate-900/95 backdrop-blur-xl text-slate-100 shadow-2xl overflow-hidden"
    >
      {/* Top Header */}
      <div
        className="px-5 py-4 border-b border-slate-800 flex items-start justify-between gap-3 shrink-0"
        style={{
          background: `linear-gradient(135deg, ${node.color}1c 0%, rgba(15,23,42,0.95) 65%)`,
        }}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            style={{
              backgroundColor: `${node.color}24`,
              borderColor: `${node.color}66`,
            }}
            className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
          >
            <Icon className="w-6 h-6" style={{ color: node.color }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white leading-tight">
                {node.label}
              </h2>
              <span
                style={{
                  backgroundColor: `${node.color}22`,
                  color: node.color,
                  borderColor: `${node.color}55`,
                }}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
              >
                {node.badge}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{node.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-colors cursor-pointer shrink-0"
          title="Revenir à la vue d'ensemble (Échap)"
        >
          <X className="w-4 h-4" />
          <span>Fermer</span>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="p-5 overflow-y-auto space-y-4">
        {/* Concrete Analogy */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
          <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-100 leading-relaxed">
            <span className="font-semibold text-amber-300">En clair : </span>
            {node.analogy}
          </p>
        </div>

        {/* Summary */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Rôle dans l’architecture
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">{node.summary}</p>
          {node.globalNote && (
            <div className="mt-2.5 flex items-center gap-2 px-3 py-2 rounded-lg bg-teal-500/15 border border-teal-400/30 text-xs text-teal-200">
              <Sparkles className="w-4 h-4 text-teal-300 shrink-0" />
              <span>{node.globalNote}</span>
            </div>
          )}
        </div>

        {/* Key Responsibilities + Associated Files side-by-side when files exist */}
        <div className={`grid grid-cols-1 ${node.files.length > 0 ? 'xl:grid-cols-2' : ''} gap-4`}>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {node.id === 'user' ? 'Action de l’utilisateur' : 'Responsabilités principales'}
            </h3>
            <ul className="space-y-1.5">
              {node.responsibilities.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed"
                >
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: node.color }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {node.files.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Fichiers & dossiers associés</span>
              </h3>
              <div className="space-y-1.5">
                {node.files.map((f, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-700/70 flex flex-col gap-0.5"
                  >
                    <code className="text-xs font-semibold text-indigo-300">
                      {f.path}
                    </code>
                    <span className="text-[11px] text-slate-400">{f.note}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Links to Neighbor Nodes */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Flux connectés (cliquer pour naviguer)
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {relatedEdges.map((edge) => {
              const otherId = edge.from === node.id ? edge.to : edge.from;
              const isOutgoing = edge.from === node.id;
              return (
                <button
                  key={edge.id}
                  type="button"
                  onClick={() => onSelectNode(otherId)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 transition-colors cursor-pointer"
                  title={edge.shortDetail}
                >
                  {edge.bidirectional ? (
                    <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isOutgoing ? 'text-indigo-400' : 'text-amber-400 rotate-180'
                      }`}
                    />
                  )}
                  <span className="font-semibold">{getNodeLabel(otherId)}</span>
                  <span className="text-[11px] text-slate-400">({edge.label})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spacious Real Repo Code Preview (omitted for human Utilisateur) */}
        {node.codePreview && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Aperçu du code dans le projet
            </h3>
            <CodeBlock
              filename={node.codePreview.filename}
              language={node.codePreview.language}
              code={node.codePreview.code}
              maxHeight="max-h-[380px]"
            />
          </div>
        )}
      </div>
    </motion.aside>
  );
};
