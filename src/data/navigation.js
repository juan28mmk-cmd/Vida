import {
  Activity,
  BarChart3,
  CheckSquare,
  Gauge,
  HeartPulse,
  PiggyBank,
  Target,
} from 'lucide-react';

export const navigationItems = [
  { label: 'Dashboard', path: '/', icon: Gauge },
  { label: 'Tareas', path: '/tareas', icon: CheckSquare },
  { label: 'Habitos', path: '/habitos', icon: HeartPulse },
  { label: 'Metas', path: '/metas', icon: Target },
  { label: 'Rendimiento', path: '/rendimiento', icon: Activity },
  { label: 'Finanzas', path: '/finanzas', icon: PiggyBank },
  { label: 'Reportes', path: '/reportes', icon: BarChart3 },
];
