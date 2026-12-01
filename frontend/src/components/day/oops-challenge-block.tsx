'use client';

import * as React from 'react';
import { Box, CheckCircle2, Copy, Check, ChevronDown, ChevronUp, Sparkles, Code2, Layers } from 'lucide-react';
import { OopsDailyQuestion } from '@/lib/data';
import { useProgressStore } from '@/lib/stores/progress-store';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface OopsChallengeBlockProps {
  question: OopsDailyQuestion;
  dayNumber: number;
  isGrandfathered?: boolean;
}

export function OopsChallengeBlock({
  question,
  dayNumber,
  isGrandfathered = false,
}: OopsChallengeBlockProps) {
  const { oopsSolved, solveOops, unsolveOops } = useProgressStore();
  const [showCode, setShowCode] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  const isDone = !!oopsSolved?.[question.id];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(question.codeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-2xl bg-gradient-to-r from-violet-950/20 via-[rgb(var(--surface))] to-fuchsia-950/20 border border-violet-500/20 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/30 uppercase tracking-wide flex items-center gap-1">
              <Box className="w-3 h-3" />
              06 / OOP & LLD Challenge
            </span>
            <span className="text-[11px] text-[rgb(var(--text-muted))]">
              1 Architectural Challenge
            </span>
            {isGrandfathered && (
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Catch-up (Optional)
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[rgb(var(--text-primary))]">
            Daily Object-Oriented Design
          </h2>
          <p className="text-xs text-[rgb(var(--text-muted))]">
            Master SOLID principles, design patterns, domain modeling, and machine coding.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isDone ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
              <span>OOP Challenge Cleared</span>
            </span>
          ) : (
            <span className="text-xs font-mono font-semibold text-violet-400 bg-violet-500/10 px-3 py-1.5 rounded-full border border-violet-500/20">
              0 / 1 Completed
            </span>
          )}
        </div>
      </div>

      {isGrandfathered && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Added in v2 update:</strong> Since you reached this day before the curriculum update, solving this OOP question is optional and will not block your streak or completion!
          </span>
        </div>
      )}

      {/* Main Challenge Card */}
      <div
        className={cn(
          'rounded-xl border transition-all duration-200 overflow-hidden',
          isDone
            ? 'bg-emerald-950/10 border-emerald-500/30'
            : 'bg-[rgb(var(--surface))] border-[rgb(var(--border))] hover:border-violet-500/40'
        )}
      >
        <div className="p-4 sm:p-5 space-y-4">
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant={
                    question.difficulty === 'Easy'
                      ? 'success'
                      : question.difficulty === 'Medium'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {question.difficulty}
                </Badge>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-violet-500/15 text-violet-300 border border-violet-500/30 flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5" />
                  {question.pillar}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30">
                  {question.pattern}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[rgb(var(--text-primary))]">
                {question.title}
              </h3>
            </div>

            {/* Mark Solved Action */}
            <button
              onClick={() => (isDone ? unsolveOops(question.id) : solveOops(question.id))}
              className={cn(
                'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer select-none',
                isDone
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-[rgb(var(--surface-raised))] text-[rgb(var(--text-secondary))] border border-[rgb(var(--border))] hover:text-violet-400 hover:border-violet-500/40'
              )}
            >
              <CheckCircle2 className={cn('w-4 h-4', isDone ? 'text-emerald-400' : 'text-zinc-500')} />
              <span>{isDone ? 'Solved' : 'Mark Solved'}</span>
            </button>
          </div>

          {/* Scenario */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wide text-violet-400 font-semibold mb-1">
              Design Scenario
            </h4>
            <p className="text-xs sm:text-sm text-[rgb(var(--text-secondary))] leading-relaxed">
              {question.scenario}
            </p>
          </div>

          {/* Requirements Checklist */}
          {question.requirements && question.requirements.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[rgb(var(--surface-raised))] border border-[rgb(var(--border))] space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-wide text-[rgb(var(--text-primary))] font-semibold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-violet-400" />
                Key Architectural Requirements
              </h4>
              <ul className="space-y-1.5">
                {question.requirements.map((req, i) => (
                  <li key={i} className="text-xs text-[rgb(var(--text-secondary))] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0 mt-1.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Architectural Explanation */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wide text-violet-400 font-semibold mb-1">
              Design Reasoning & Tradeoffs
            </h4>
            <p className="text-xs sm:text-sm text-[rgb(var(--text-secondary))] leading-relaxed">
              {question.designExplanation}
            </p>
          </div>

          {/* Code Blueprint Section */}
          <div className="pt-2 border-t border-[rgb(var(--border))]">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => setShowCode(!showCode)}
                className="flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors cursor-pointer"
              >
                {showCode ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{showCode ? 'Hide Class Blueprint' : 'Show Class Blueprint'}</span>
              </button>

              {showCode && (
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 text-[10px] text-[rgb(var(--text-muted))] hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              )}
            </div>

            {showCode && (
              <pre className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-violet-200 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {question.codeSnippet}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
