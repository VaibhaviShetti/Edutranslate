import { NextRequest, NextResponse } from 'next/server';
import { translateAcademicText } from '@/lib/gemini';
import { TargetLanguage } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, targetLanguage, subject, courseCode, apiKeyOverride } = body;

    if (!text || typeof text !== 'string' || text.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Text to translate is required' },
        { status: 400 }
      );
    }

    if (!targetLanguage) {
      return NextResponse.json(
        { success: false, error: 'Target language is required' },
        { status: 400 }
      );
    }

    const result = await translateAcademicText(
      text,
      targetLanguage as TargetLanguage,
      subject,
      courseCode,
      apiKeyOverride
    );

    return NextResponse.json({
      success: true,
      translatedText: result.translatedText,
      glossary: result.glossary,
      modelUsed: result.modelUsed,
      isFallback: result.isFallback,
      notes: result.notes,
    });
  } catch (error: unknown) {
    console.error('Translation route failure:', error);
    const message = error instanceof Error ? error.message : 'Translation processing error';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
