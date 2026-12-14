import React from 'react';
import { Activity, BookOpen, Command, Disc, Sparkles } from 'lucide-react';
import { SubjectIconKey } from '../types/academic';

interface SubjectIconProps {
  iconKey: SubjectIconKey;
  className?: string;
}

export const SubjectIcon: React.FC<SubjectIconProps> = ({ iconKey, className = '' }) => {
  switch (iconKey) {
    case 'command':
      return <Command className={`w-[18px] h-[18px] stroke-[2] ${className}`} aria-hidden="true" />;
    case 'disc':
      return <Disc className={`w-[18px] h-[18px] stroke-[2] ${className}`} aria-hidden="true" />;
    case 'lambda':
      return (
        <span className={`font-sans text-[17px] font-semibold leading-none ${className}`} aria-hidden="true">
          λ
        </span>
      );
    case 'sigma':
      return (
        <span className={`font-sans text-[17px] font-semibold leading-none ${className}`} aria-hidden="true">
          Σ
        </span>
      );
    case 'activity':
      return <Activity className={`w-[18px] h-[18px] stroke-[2] ${className}`} aria-hidden="true" />;
    case 'spark':
      return <Sparkles className={`w-[18px] h-[18px] stroke-[2] ${className}`} aria-hidden="true" />;
    case 'letter-r':
      return (
        <span className={`font-display text-[15px] font-bold leading-none ${className}`} aria-hidden="true">
          R
        </span>
      );
    case 'python':
      return (
        <span className={`font-display text-[14px] font-bold leading-none ${className}`} aria-hidden="true">
          Py
        </span>
      );
    case 'french':
      return (
        <span className={`font-display text-[14px] font-bold leading-none ${className}`} aria-hidden="true">
          Fr
        </span>
      );
    case 'letter-e':
      return (
        <span className={`font-display text-[15px] font-bold leading-none ${className}`} aria-hidden="true">
          E
        </span>
      );
    default:
      return <BookOpen className={`w-[18px] h-[18px] stroke-[2] ${className}`} aria-hidden="true" />;
  }
};
