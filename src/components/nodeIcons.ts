import React from 'react';
import {
  Box,
  Cpu,
  Database,
  FileCog,
  GitFork,
  LayoutTemplate,
  PanelsTopLeft,
  Wrench,
} from 'lucide-react';
import { NodeId } from '../types';

const HumanEmojiIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
}) =>
  React.createElement(
    'span',
    {
      role: 'img',
      'aria-label': 'Utilisateur',
      className: `inline-flex items-center justify-center text-xl leading-none select-none ${className ?? ''}`,
    },
    '🧑'
  );

export const NODE_ICONS: Record<NodeId, React.FC<{ className?: string; style?: React.CSSProperties }>> = {
  user: HumanEmojiIcon,
  htaccess: FileCog,
  router: GitFork,
  utils: Wrench,
  controller: Cpu,
  model: Box,
  bdd: Database,
  views: LayoutTemplate,
  templates: PanelsTopLeft,
};
