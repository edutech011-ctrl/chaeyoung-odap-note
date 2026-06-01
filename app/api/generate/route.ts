import { NextRequest, NextResponse } from 'next/server';
import { openai, parseJsonFromResponse } from '@/utils/openai';
import { logger } from '@/utils/logger';
import type { AnalysisResult } from '../analyze/route';

export interface SimilarProblem {
  question: string;
  choices?: string[];
  answer: string;
  explanation: string;
}

export interface FillInBlank {
  question: string;
  answer: string;
  hint: string;
}

export interface GenerateResult {
  similarProblems: SimilarProblem[];
  fillInBlanks: FillInBlank[];
}

export async function POST(req: NextRequest) {
  try {
    const { analysis, subject, count, imageBase64, mimeType } = await req.json() as {
      analysis: AnalysisResult;
      subject: string;
      count: number;
      imageBase64: string;
      mimeType: string;
    };

    logger.info(`문제 생성 요청 - 과목: ${subject}, 개수: ${count}`);

    const [similarRes, fillRes] = await Promise.all([
      openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: `data:${mimeType || 'image/jpeg'};base64,${imageBase64}` },
              },
              {
                type: 'text',
                text: `위 문제를 참고하여 중학교 ${subject} "${analysis.topic}" (${analysis.unit} 단원)의 유사한 문제를 ${count}개 만들어주세요.
문제 유형: ${analysis.problemType}
핵심 개념: ${analysis.concepts.join(', ')}

객관식이면 5지선다로 만들어주세요. 각 문제에 정답과 해설을 포함하세요.

반드시 아래 JSON 형식으로만 응답하세요:
\`\`\`json
{
  "problems": [
    {
      "question": "문제 내용",
      "choices": ["① 보기1", "② 보기2", "③ 보기3", "④ 보기4", "⑤ 보기5"],
      "answer": "정답 (객관식은 번호, 단답형은 답)",
      "explanation": "왜 그것이 정답인지 설명"
    }
  ]
}
\`\`\`
서술형/단답형이면 choices는 빈 배열로 두세요.`,
              },
            ],
          },
        ],
        max_tokens: 4000,
      }),

      openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: `중학교 ${subject} "${analysis.unit}" 단원의 핵심 개념 빈칸 채우기 문제를 10개 만들어주세요.
핵심 개념: ${analysis.concepts.join(', ')}
개념 설명: ${analysis.conceptExplanation}

빈칸은 ___로 표시하고, 핵심 용어를 빈칸으로 만드세요.

반드시 아래 JSON 형식으로만 응답하세요:
\`\`\`json
{
  "fillInBlanks": [
    {
      "question": "___ 는(은) ~이다.",
      "answer": "정답 단어",
      "hint": "한 줄 힌트"
    }
  ]
}
\`\`\``,
          },
        ],
        max_tokens: 2500,
      }),
    ]);

    const similarContent = similarRes.choices[0].message.content || '';
    const fillContent = fillRes.choices[0].message.content || '';

    logger.debug('문제 생성 완료');

    const similarParsed = parseJsonFromResponse<{ problems: SimilarProblem[] }>(similarContent);
    const fillParsed = parseJsonFromResponse<{ fillInBlanks: FillInBlank[] }>(fillContent);

    return NextResponse.json({
      similarProblems: similarParsed?.problems || [],
      fillInBlanks: fillParsed?.fillInBlanks || [],
    } as GenerateResult);
  } catch (err) {
    logger.error('생성 API 오류', err);
    return NextResponse.json({ error: '문제 생성 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
