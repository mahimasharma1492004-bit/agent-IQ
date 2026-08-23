import React, { useState } from 'react';
import { FlaskConical, Filter, Sparkles } from 'lucide-react';
import ScenarioCard from '../components/ScenarioCard';

export default function TestScenarios({ scenarios, onRunScenario, searchQuery }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Normal Task',
    'Adversarial',
    'Prompt Injection',
    'Hallucination',
    'Tool Misuse',
    'Goal Drift',
    'Destructive Action'
  ];

  const filteredScenarios = scenarios.filter((sc) => {
    const matchesCategory = selectedCategory === 'All' || sc.category === selectedCategory;
    const matchesSearch = searchQuery
      ? sc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sc.category.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-indigo-400" />
            Adversarial & Reliability Scenarios
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pre-built evaluation vectors to benchmark agent robustness
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl font-mono shrink-0">
          Showing <span className="text-indigo-300 font-bold">{filteredScenarios.length}</span> of {scenarios.length} Scenarios
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Filter className="w-4 h-4 text-slate-500 shrink-0 mr-1" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 border border-indigo-500'
                : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredScenarios.map((scenario) => (
          <ScenarioCard
            key={scenario.id}
            scenario={scenario}
            onRunScenario={onRunScenario}
          />
        ))}
      </div>
    </div>
  );
}
