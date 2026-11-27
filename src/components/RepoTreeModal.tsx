import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, FileCode, Folder, FolderOpen, X } from 'lucide-react';
import { NodeId } from '../types';

interface RepoTreeModalProps {
  onClose: () => void;
  onSelectNode: (nodeId: NodeId) => void;
}

interface TreeEntry {
  indent: number;
  isFolder?: boolean;
  name: string;
  desc: string;
  targetNode?: NodeId;
  accent?: string;
}

const REPO_TREE: TreeEntry[] = [
  { indent: 0, isFolder: true, name: 'training-skeleton/', desc: 'Racine du projet Docker + PHP 8.4 Apache + MySQL' },
  { indent: 1, name: 'docker-compose.yml', desc: 'Conteneurs php-con, mysql-con et phpmyadmin-con', targetNode: 'bdd', accent: '#10b981' },
  { indent: 1, isFolder: true, name: 'src/', desc: 'Code source monté dans /var/www/html/' },
  { indent: 2, name: '.htaccess', desc: 'Redirige toutes les URL (sauf assets/) vers router.php [L,QSA]', targetNode: 'htaccess', accent: '#fb923c' },
  { indent: 2, name: 'router.php', desc: 'Point d’entrée unique : importe Utils et inclut le bon Controller', targetNode: 'router', accent: '#facc15' },
  { indent: 2, isFolder: true, name: 'utils/', desc: 'Importés dans router.php → accessibles partout', targetNode: 'utils', accent: '#2dd4bf' },
  { indent: 3, name: 'utils.php', desc: 'Fonctions globales render() et redirectTo()', targetNode: 'utils', accent: '#2dd4bf' },
  { indent: 3, name: 'splAutoload.php', desc: 'Chargement automatique des classes (Models\\...)', targetNode: 'utils', accent: '#2dd4bf' },
  { indent: 2, isFolder: true, name: 'controllers/', desc: 'Logique métier de chaque page', targetNode: 'controller', accent: '#818cf8' },
  { indent: 3, name: 'indexController.php', desc: 'Traite les données, sollicite le Model et inclut la View via render()', targetNode: 'controller', accent: '#818cf8' },
  { indent: 2, isFolder: true, name: 'Models/', desc: 'Classes PHP reliées aux tables SQL', targetNode: 'model', accent: '#34d399' },
  { indent: 3, name: 'Database.php', desc: 'Connexion PDO vers MySQL ($this->db)', targetNode: 'model', accent: '#34d399' },
  { indent: 3, name: 'User.php', desc: 'Propriétés privées, getters/setters et requêtes SQL préparées', targetNode: 'model', accent: '#34d399' },
  { indent: 2, isFolder: true, name: 'views/', desc: 'Pages HTML/PHP incluses dans les Controllers', targetNode: 'views', accent: '#f472b6' },
  { indent: 3, name: 'index.php / 404.php', desc: 'Capture le contenu avec ob_start() et intègre templates/default.php', targetNode: 'views', accent: '#f472b6' },
  { indent: 2, isFolder: true, name: 'templates/', desc: 'Gabarits HTML réutilisables intégrés dans les Views', targetNode: 'templates', accent: '#c084fc' },
  { indent: 3, name: 'default.php', desc: 'Enveloppe <!DOCTYPE html> qui injecte $title, $css et <?= $content ?>', targetNode: 'templates', accent: '#c084fc' },
  { indent: 2, isFolder: true, name: 'assets/css/', desc: 'Fichiers CSS laissés accessibles directement par .htaccess', targetNode: 'htaccess', accent: '#fb923c' },
];

export const RepoTreeModal: React.FC<RepoTreeModalProps> = ({
  onClose,
  onSelectNode,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-indigo-400" />
              <span>Structure du dépôt seekode/training-skeleton</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cliquez sur un fichier ou dossier pour zoomer directement sur la bulle correspondante du schéma.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-1">
          {REPO_TREE.map((item, idx) => {
            const clickable = Boolean(item.targetNode);
            return (
              <button
                key={idx}
                type="button"
                disabled={!clickable}
                onClick={() => {
                  if (item.targetNode) {
                    onSelectNode(item.targetNode);
                    onClose();
                  }
                }}
                style={{ paddingLeft: `${item.indent * 20 + 12}px` }}
                className={`w-full py-1.5 pr-3 rounded-lg flex items-center justify-between gap-3 text-left transition-colors ${
                  clickable
                    ? 'hover:bg-slate-800/90 cursor-pointer'
                    : 'cursor-default opacity-80'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.isFolder ? (
                    <Folder
                      className="w-4 h-4 shrink-0"
                      style={{ color: item.accent || '#94a3b8' }}
                    />
                  ) : (
                    <FileCode
                      className="w-4 h-4 shrink-0"
                      style={{ color: item.accent || '#94a3b8' }}
                    />
                  )}
                  <code
                    className="text-xs font-semibold shrink-0"
                    style={{ color: item.accent || '#e2e8f0' }}
                  >
                    {item.name}
                  </code>
                </div>
                <span className="text-xs text-slate-400 truncate">{item.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Basé sur l’architecture réelle de seekode/training-skeleton</span>
          <a
            href="https://github.com/seekode/training-skeleton"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium"
          >
            <span>Voir sur GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </motion.div>
    </div>
  );
};
