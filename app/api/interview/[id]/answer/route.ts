import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { getEvaluationPrompt } from '@/lib/prompts';
import { JobRole } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { questionId, answerText } = body;

    if (!questionId || !answerText) {
      return NextResponse.json(
        { error: 'questionId and answerText are required' },
        { status: 400 }
      );
    }

    // Get the interview and question
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        questions: {
          where: { id: questionId },
        },
      },
    });

    if (!interview || interview.questions.length === 0) {
      return NextResponse.json(
        { error: 'Interview or question not found' },
        { status: 404 }
      );
    }

    const question = interview.questions[0];

    // Get evaluation from GPT-3.5
    const evaluationPrompt = getEvaluationPrompt(
      interview.jobRole as JobRole,
      question.questionText,
      answerText
    );

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: evaluationPrompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const evaluationText = completion.choices[0]?.message?.content?.trim();

    if (!evaluationText) {
      throw new Error('Failed to get evaluation from AI');
    }

    // Parse the JSON response
    const evaluation = JSON.parse(evaluationText);

    // Calculate overall score
    const overallScore =
      (evaluation.structureScore +
        evaluation.relevanceScore +
        evaluation.toneScore) /
      3;

    // Update question with answer and evaluation
    await prisma.question.update({
      where: { id: questionId },
      data: {
        answerText,
        structureScore: evaluation.structureScore,
        relevanceScore: evaluation.relevanceScore,
        toneScore: evaluation.toneScore,
        overallScore,
        feedback: JSON.stringify({ suggestions: evaluation.suggestions }),
      },
    });

    return NextResponse.json({
      evaluation: {
        structureScore: evaluation.structureScore,
        relevanceScore: evaluation.relevanceScore,
        toneScore: evaluation.toneScore,
        overallScore,
        suggestions: evaluation.suggestions,
      },
    });
  } catch (error) {
    console.error('Error evaluating answer:', error);
    return NextResponse.json(
      {
        error: 'Failed to evaluate answer',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
