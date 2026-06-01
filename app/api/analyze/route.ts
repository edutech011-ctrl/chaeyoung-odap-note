import { NextRequest, NextResponse } from 'next/server';
import { openai, parseJsonFromResponse } from '@/utils/openai';
import { logger } from '@/utils/logger';

export interface AnalysisResult {
  topic: string;
  unit: string;
  concepts: string[];
  problemType: string;
  conceptExplanation: string;
}

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, subject, mimeType } = await req.json();

    if (!imageBase64 || !subject) {
      return NextResponse.json({ error: '이미지와 과목을 모두 입력해주세요.' }, { status: 400 });
    }

    logger.info(`분석 요청 - 과목: ${subject}`);

    const response = await openai.chat.completions.create({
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
              text: `이 문제는 중학교 ${subject} 과목의 문제입니다. 아래 형식에 맞게 분석해주세요.

반드시 아래 JSON 형식으로만 응답하세요 (다른 설명 없이):
\`\`\`json
{
  "topic": "문제의 핵심 주제",
  "unit": "해당 단원명",
  "concepts": ["핵심개념1", "핵심개념2", "핵심개념3", "핵심개념4", "핵심개념5"],
  "problemType": "문제 유형 (예: 객관식, 서술형, 빈칸채우기 등)",
  "conceptExplanation": "이 단원의 주요 개념을 3~5문장으로 설명"
}
\`\`\``,
            },
          ],
        },
      ],
      max_tokens: 1200,
    });

    const content = response.choices[0].message.content || '';
    logger.debug('GPT 분석 응답 수신');

    const analysis = parseJsonFromResponse<AnalysisResult>(content);

    if (!analysis) {
      logger.error('JSON 파싱 실패', content);
      return NextResponse.json({ error: '분석 결과를 처리하지 못했습니다. 다시 시도해주세요.' }, { status: 500 });
    }

    return NextResponse.json(analysis);
  } catch (err) {
    logger.error('분석 API 오류', err);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
