import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { getQuestionGenerationPrompt } from '@/lib/prompts';
import { InterviewMode, JobRole } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mode, jobRole } = body as {
      mode: InterviewMode;
      jobRole: JobRole;
    };

    // Validate input
    if (!mode || !jobRole) {
      return NextResponse.json(
        { error: 'Mode and jobRole are required' },
        { status: 400 }
      );
    }

    if (mode !== 'text' && mode !== 'voice') {
      return NextResponse.json(
        { error: 'Invalid mode. Must be "text" or "voice"' },
        { status: 400 }
      );
    }

    // Create interview record
    const interview = await prisma.interview.create({
      data: {
        jobRole,
        mode,
        status: 'in_progress',
      },
    });

    // Generate first question using GPT-3.5
    const questionPrompt = getQuestionGenerationPrompt(jobRole, 1, []);

    let questionText = 'Tell me about your relevant experience for this role.';

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: questionPrompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      questionText =
        completion.choices[0]?.message?.content?.trim() || questionText;
    } catch (aiError) {
      console.error('OpenAI API error, using fallback question:', aiError);
      // Continue with fallback question
    }

    // Save first question to database
    const question = await prisma.question.create({
      data: {
        interviewId: interview.id,
        questionText,
        order: 1,
      },
    });

    return NextResponse.json({
      interviewId: interview.id,
      firstQuestion: {
        id: question.id,
        questionText: question.questionText,
        order: question.order,
      },
    });
  } catch (error) {
    console.error('Error starting interview:', error);
    return NextResponse.json(
      {
        error: 'Failed to start interview',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
