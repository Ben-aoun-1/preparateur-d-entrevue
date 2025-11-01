import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { getQuestionGenerationPrompt } from '@/lib/prompts';
import { JobRole } from '@/types';

const TOTAL_QUESTIONS = 5;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get the interview with all questions
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!interview) {
      return NextResponse.json({ error: 'Interview not found' }, { status: 404 });
    }

    const currentQuestionCount = interview.questions.length;

    // Check if interview is complete
    if (currentQuestionCount >= TOTAL_QUESTIONS) {
      // Calculate overall interview score
      const scores = interview.questions
        .filter((q) => q.overallScore !== null)
        .map((q) => q.overallScore as number);

      const overallScore =
        scores.length > 0
          ? scores.reduce((acc, score) => acc + score, 0) / scores.length
          : 0;

      // Update interview status
      await prisma.interview.update({
        where: { id },
        data: {
          status: 'completed',
          overallScore,
        },
      });

      return NextResponse.json({
        completed: true,
        overallScore,
      });
    }

    // Generate next question
    const previousQuestions = interview.questions.map((q) => q.questionText);
    const nextQuestionNumber = currentQuestionCount + 1;

    const questionPrompt = getQuestionGenerationPrompt(
      interview.jobRole as JobRole,
      nextQuestionNumber,
      previousQuestions
    );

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

    const questionText =
      completion.choices[0]?.message?.content?.trim() ||
      'Tell me more about your experience.';

    // Save next question to database
    const question = await prisma.question.create({
      data: {
        interviewId: id,
        questionText,
        order: nextQuestionNumber,
      },
    });

    return NextResponse.json({
      completed: false,
      nextQuestion: {
        id: question.id,
        questionText: question.questionText,
        order: question.order,
      },
    });
  } catch (error) {
    console.error('Error getting next question:', error);
    return NextResponse.json(
      {
        error: 'Failed to get next question',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
