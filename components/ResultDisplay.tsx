'use client';

import { useState } from 'react';
import type { AnalysisResult } from '@/app/api/analyze/route';
import type { SimilarProblem, FillInBlank } from '@/app/api/generate/route';

interface ResultDisplayProps {
  analysis: AnalysisResult;
  similarProblems: SimilarProblem[];
  fillInBlanks: FillInBlank[];
}

export default function ResultDisplay({ analysis, similarProblems, fillInBlanks }: ResultDisplayProps) {
  const [showAnswers, setShowAnswers] = useState<Record<number, boolean>>({});
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [checkedBlanks, setCheckedBlanks] = useState<Record<number, boolean | null>>({});

  const toggleAnswer = (idx: number) => {
    setShowAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const checkBlankAnswer = (idx: number, correct: string) => {
    const userAns = (userAnswers[idx] || '').trim();
    setCheckedBlanks((prev) => ({ ...prev, [idx]: userAns === correct.trim() }));
  };

  return (
    <div className="w-full space-y-6 mt-4">

      {/* 분석 결과 */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          🔍 문제 분석 결과
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-xs font-semibold text-green-500 mb-1">단원</p>
            <p className="text-gray-800 font-bold">{analysis.unit}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-xs font-semibold text-green-500 mb-1">주제</p>
            <p className="text-gray-800 font-bold">{analysis.topic}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-xs font-semibold text-green-500 mb-1">문제 유형</p>
            <p className="text-gray-700">{analysis.problemType}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-xs font-semibold text-green-500 mb-2">핵심 개념</p>
            <div className="flex flex-wrap gap-1.5">
              {analysis.concepts.map((c, i) => (
                <span key={i} className="bg-green-500 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
          <p className="text-xs font-semibold text-amber-600 mb-2">📝 개념 설명</p>
          <p className="text-gray-600 text-sm leading-relaxed">{analysis.conceptExplanation}</p>
        </div>
      </section>

      {/* 유사 문제 */}
      {similarProblems.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            📝 유사 문제 <span className="text-sm font-normal text-gray-400">({similarProblems.length}개)</span>
          </h2>
          <div className="space-y-4">
            {similarProblems.map((prob, idx) => (
              <div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <p className="font-semibold text-gray-800 mb-3 text-sm">
                  <span className="inline-block bg-green-500 text-white text-xs px-2 py-0.5 rounded-full mr-2 font-bold">Q{idx + 1}</span>
                  {prob.question}
                </p>
                {prob.choices && prob.choices.length > 0 && (
                  <ul className="space-y-1 mb-3">
                    {prob.choices.map((choice, ci) => (
                      <li key={ci} className="text-gray-600 text-sm pl-2">{choice}</li>
                    ))}
                  </ul>
                )}
                <button
                  onClick={() => toggleAnswer(idx)}
                  className="text-xs font-semibold text-green-600 hover:text-green-800 underline transition-colors"
                >
                  {showAnswers[idx] ? '▲ 정답 숨기기' : '▼ 정답 보기'}
                </button>
                {showAnswers[idx] && (
                  <div className="mt-3 bg-white rounded-lg p-3 border border-green-100">
                    <p className="font-bold text-green-700 text-sm">
                      ✅ 정답: <span className="text-green-600">{prob.answer}</span>
                    </p>
                    <p className="text-gray-500 text-xs mt-1">💡 {prob.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 빈칸 채우기 */}
      {fillInBlanks.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
            ✏️ 빈칸 채우기 <span className="text-sm font-normal text-gray-400">(10개)</span>
          </h2>
          <p className="text-xs text-gray-400 mb-4">핵심 개념을 직접 입력하고 채점해보세요!</p>
          <div className="space-y-3">
            {fillInBlanks.map((fb, idx) => (
              <div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <p className="font-semibold text-gray-800 text-sm mb-1">
                  <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full mr-2 font-bold">{idx + 1}</span>
                  {fb.question}
                </p>
                <p className="text-xs text-gray-400 mb-3">힌트: {fb.hint}</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="답을 입력하세요"
                    value={userAnswers[idx] || ''}
                    onChange={(e) => {
                      setUserAnswers((prev) => ({ ...prev, [idx]: e.target.value }));
                      setCheckedBlanks((prev) => ({ ...prev, [idx]: null }));
                    }}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400 bg-white"
                  />
                  <button
                    onClick={() => checkBlankAnswer(idx, fb.answer)}
                    className="bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
                  >
                    채점
                  </button>
                </div>
                {checkedBlanks[idx] !== undefined && checkedBlanks[idx] !== null && (
                  <p className={`mt-2 text-xs font-bold ${checkedBlanks[idx] ? 'text-green-600' : 'text-red-500'}`}>
                    {checkedBlanks[idx] ? '✅ 정답입니다!' : `❌ 오답! 정답: ${fb.answer}`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
