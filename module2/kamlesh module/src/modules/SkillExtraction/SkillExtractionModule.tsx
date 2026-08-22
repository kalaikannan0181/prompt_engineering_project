import { CareerGapAnalysis } from './components/CareerGapAnalysis';

export interface SkillExtractionModuleProps { className?: string; }

export function SkillExtractionModule({ className = '' }: SkillExtractionModuleProps) {
  return <section className={`skill-module ${className}`}><CareerGapAnalysis /></section>;
}
