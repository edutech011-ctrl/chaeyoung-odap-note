'use client';

import { useState } from 'react';
import SubjectSelector, { type Subject } from '@/components/SubjectSelector';
import ImageUploader from '@/components/ImageUploader';
import ProblemCountSelector from '@/components/ProblemCountSelector';
import ResultDisplay from '@/components/ResultDisplay';
import { logger } from '@/utils/logger';
import type { AnalysisResult } from '@/app/api/analyze/route';
import type { SimilarProblem, FillInBlank } from '@/app/api/generate/route';

type Step = 'idle' | 'analyzing' | 'generating' | 'done' | 'error';

interface Results {
  analysis: AnalysisResult;
  similarProblems: SimilarProblem[];
  fillInBlanks: FillInBlank[];
}

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [count, setCount] = useState<number>(5);
  const [step, setStep] = useState<Step>('idle');
  const [results, setResults] = useState<Results | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleImageUpload = (base64: string, mimeType: string, preview: string) => {
    setImageBase64(base64);
    setImageMime(mimeType);
    setImagePreview(preview);
    setResults(null);
    setStep('idle');
  };

  const handleGenerate = async () => {
    if (!subject) { alert('과목을 선택해주세요!'); return; }
    if (!imageBase64) { alert('문제 사진을 업로드해주세요!'); return; }

    setStep('analyzing');
    setResults(null);
    setErrorMsg('');

    try {
      logger.info('문제 분석 시작');
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, subject, mimeType: imageMime }),
      });

      if (!analyzeRes.ok) {
        const err = await analyzeRes.json();
        throw new Error(err.error || '분석 실패');
      }

      const analysis: AnalysisResult = await analyzeRes.json();
      logger.info('분석 완료, 문제 생성 시작');

      setStep('generating');

      const generateRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis, subject, count, imageBase64, mimeType: imageMime }),
      });

      if (!generateRes.ok) {
        const err = await generateRes.json();
        throw new Error(err.error || '문제 생성 실패');
      }

      const { similarProblems, fillInBlanks } = await generateRes.json();
      logger.info(`문제 생성 완료: 유사문제 ${similarProblems.length}개, 빈칸 ${fillInBlanks.length}개`);

      setResults({ analysis, similarProblems, fillInBlanks });
      setStep('done');
    } catch (err) {
      logger.error('생성 오류', err);
      setErrorMsg(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      setStep('error');
    }
  };

  const isLoading = step === 'analyzing' || step === 'generating';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-xl">
            📗
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">채영이의 오답노트</h1>
            <p className="text-xs text-gray-400">문제 사진 → AI 유사 문제 생성</p>
          </div>
          <div className="ml-auto w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-xl">
            ✏️
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* 카드 */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">

          {/* 과목 선택 */}
          <SubjectSelector selected={subject} onSelect={setSubject} />

          <hr className="border-gray-100" />

          {/* 이미지 업로드 */}
          <ImageUploader onImageUpload={handleImageUpload} preview={imagePreview} />

          <hr className="border-gray-100" />

          {/* 문제 개수 선택 */}
          <ProblemCountSelector count={count} onChange={setCount} />

          {/* 생성 버튼 */}
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className={`
              w-full py-4 rounded-xl text-base font-bold tracking-wide transition-all duration-150
              flex items-center justify-center gap-2
              ${isLoading
                ? 'bg-green-100 text-green-400 cursor-not-allowed'
                : 'bg-green-500 text-white hover:bg-green-600 active:scale-[0.99] shadow-sm'
              }
            `}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                {step === 'analyzing' ? '문제 분석 중...' : '문제 생성 중...'}
              </>
            ) : (
              '문제 생성하기'
            )}
          </button>

          {/* 상태 메시지 */}
          {step === 'analyzing' && (
            <p className="text-center text-green-600 text-xs animate-pulse">
              업로드한 문제를 AI가 분석하고 있어요. 잠시만 기다려주세요.
            </p>
          )}
          {step === 'generating' && (
            <p className="text-center text-green-600 text-xs animate-pulse">
              유사 문제와 빈칸 채우기 문제를 만들고 있어요.
            </p>
          )}
          {step === 'error' && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-red-500 text-xs font-medium">
              ❌ {errorMsg}
            </div>
          )}
        </div>

        {/* 결과 */}
        {results && step === 'done' && (
          <ResultDisplay
            analysis={results.analysis}
            similarProblems={results.similarProblems}
            fillInBlanks={results.fillInBlanks}
          />
        )}
      </main>
    </div>
  );
}
