'use client';

import * as React from 'react';
import { Database, CheckCircle2, ChevronDown, ChevronUp, Copy, Check, Sparkles, HelpCircle } from 'lucide-react';
import { SqlDailyQuestion } from '@/lib/data';
import { useProgressStore } from '@/lib/stores/progress-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SqlChallengesBlockProps {
  questions: SqlDailyQuestion[];
  dayNumber: number;
  isGrandfathered?: boolean;
}

export function SqlChallengesBlock({
  questions,
  dayNumber,
  isGrandfathered = false,
}: SqlChallengesBlockProps) {
  const { sqlSolved, solveSql, unsolveSql } = useProgressStore();
  const [expandedSolutions, setExpandedSolutions] = React.useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyQuery = (id: string, query: string) => {
    navigator.clipboard.writeText(query);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const solvedCount = questions.filter((q) => sqlSolved?.[q.id]).length;
  const allSolved = questions.length > 0 && solvedCount === questions.length;

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-2xl bg-gradient-to-r from-cyan-950/20 via-[rgb(var(--surface))] to-blue-950/20 border border-cyan-500/20 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 uppercase tracking-wide flex items-center gap-1">
              <Database className="w-3 h-3" />
              05 / SQL Challenges
            </span>
            <span className="text-[11px] text-[rgb(var(--text-muted))]">
              2 Practice Queries
            </span>
            {isGrandfathered && (
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Catch-up (Optional)
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[rgb(var(--text-primary))]">
            Daily SQL Challenges
          </h2>
          <p className="text-xs text-[rgb(var(--text-muted))]">
            Master relational schema queries, joins, aggregates, and window analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {allSolved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
              <span>All SQL Cleared ({solvedCount}/{questions.length})</span>
            </span>
          ) : (
            <span className="text-xs font-mono font-semibold text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
              {solvedCount} / {questions.length} Solved
            </span>
          )}
        </div>
      </div>

      {isGrandfathered && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Added in v2 update:</strong> Since you reached this day before the curriculum update, solving these SQL questions is optional and will not block your streak or completion!
          </span>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-3">
        {questions.map((q, idx) => {
          const isDone = !!sqlSolved?.[q.id];
          const isExpanded = !!expandedSolutions[q.id];
          const isCopied = copiedId === q.id;

          return (
            <div
              key={q.id}
              className={cn(
                'rounded-xl border transition-all duration-200 overflow-hidden',
                isDone
                  ? 'bg-emerald-950/10 border-emerald-500/30'
                  : 'bg-[rgb(var(--surface))] border-[rgb(var(--border))] hover:border-cyan-500/40'
              )}
            >
              <div className="p-4 space-y-3">
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-cyan-400">
                        #{idx + 1}
                      </span>
                      <Badge
                        variant={
                          q.difficulty === 'Easy'
                            ? 'success'
                            : q.difficulty === 'Medium'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {q.difficulty}
                      </Badge>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {q.topic}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-[rgb(var(--text-primary))]">
                      {q.title}
                    </h3>
                  </div>

                  {/* Mark solved checkbox */}
                  <button
                    onClick={() => (isDone ? unsolveSql(q.id) : solveSql(q.id))}
                    className={cn(
                      'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer select-none',
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-[rgb(var(--surface-raised))] text-[rgb(var(--text-secondary))] border border-[rgb(var(--border))] hover:text-cyan-400 hover:border-cyan-500/40'
                    )}
                  >
                    <CheckCircle2 className={cn('w-4 h-4', isDone ? 'text-emerald-400' : 'text-zinc-500')} />
                    <span>{isDone ? 'Solved' : 'Mark Solved'}</span>
                  </button>
                </div>

                {/* Scenario */}
                <p className="text-xs sm:text-sm text-[rgb(var(--text-secondary))] leading-relaxed">
                  {q.scenario}
                </p>

                {/* Schema box */}
                <div className="p-2.5 rounded-lg bg-[rgb(var(--surface-raised))] border border-[rgb(var(--border))] text-xs font-mono text-[rgb(var(--text-muted))]">
                  <span className="text-cyan-400 font-bold mr-2">Schema:</span>
                  <span>{q.schema}</span>
                </div>

                {/* Solution Reveal Accordion */}
                <div className="pt-1">
                  <button
                    onClick={() => toggleSolution(q.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{isExpanded ? 'Hide Query & Explanation' : 'View Expected SQL & Explanation'}</span>
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-3 p-3.5 rounded-xl bg-black/40 border border-cyan-500/20 animate-fadeIn">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wide text-cyan-400">
                            SQL Query
                          </span>
                          <button
                            onClick={() => copyQuery(q.id, q.expectedQuery)}
                            className="flex items-center gap-1 text-[10px] text-[rgb(var(--text-muted))] hover:text-white transition-colors cursor-pointer"
                          >
                            {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-mono text-cyan-200 overflow-x-auto whitespace-pre-wrap">
                          {q.expectedQuery}
                        </pre>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wide text-cyan-400">
                          Explanation
                        </span>
                        <p className="text-xs text-[rgb(var(--text-secondary))] mt-1 leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
