import { BrainCircuit, ShieldCheck } from 'lucide-react';
import { SkillExtractionModule } from './modules/SkillExtraction';
import './App.css';

export function App() {
  return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-mark"><BrainCircuit size={20} /></div><span>talent<span className="brand-accent">signal</span></span></div><div className="topbar-status"><ShieldCheck size={15} /> Private by design <span className="status-dot" /></div></header><main><SkillExtractionModule /></main><footer><span>AI SKILL EXTRACTION</span><span>Structured output for the next stage of your hiring workflow</span></footer></div>;
}

export default App;
