import React from 'react';
import {
  Briefcase,
  Dumbbell,
  GraduationCap,
  Heart,
  Layers,
  Moon,
  Music,
  Plane,
  ShoppingBag,
  Sparkles,
  User,
  Utensils,
  Zap,
  Tag,
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Dumbbell':
      return <Dumbbell className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'User':
      return <User className={className} />;
    case 'Moon':
      return <Moon className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Plane':
      return <Plane className={className} />;
    case 'Music':
      return <Music className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Layers':
    default:
      return <Layers className={className} />;
  }
};

export const AVAILABLE_CATEGORY_ICONS = [
  { id: 'GraduationCap', label: 'Study' },
  { id: 'Briefcase', label: 'Work' },
  { id: 'Dumbbell', label: 'Exercise' },
  { id: 'Utensils', label: 'Food' },
  { id: 'ShoppingBag', label: 'Shopping' },
  { id: 'User', label: 'Personal' },
  { id: 'Moon', label: 'Rest' },
  { id: 'Heart', label: 'Health' },
  { id: 'Plane', label: 'Travel' },
  { id: 'Music', label: 'Creative' },
  { id: 'Zap', label: 'Focus' },
  { id: 'Sparkles', label: 'Special' },
  { id: 'Layers', label: 'General' },
];
