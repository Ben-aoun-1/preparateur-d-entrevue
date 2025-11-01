import { JobRole } from '@/types';

// Job role descriptions for context
export const JOB_ROLE_DESCRIPTIONS: Record<string, string> = {
  'Software Engineer (Frontend)': 'Frontend development focusing on React, TypeScript, HTML/CSS, responsive design, and user interface implementation',
  'Software Engineer (Backend)': 'Backend development focusing on APIs, databases, server architecture, security, and system design',
  'Software Engineer (Full-Stack)': 'Full-stack development covering both frontend and backend technologies, system architecture, and end-to-end feature implementation',
  'Product Manager': 'Product management including product strategy, roadmap planning, stakeholder management, user research, and data-driven decision making',
  'Data Analyst': 'Data analysis including SQL, data visualization, statistical analysis, business intelligence, and reporting',
  'Data Scientist': 'Data science including machine learning, statistical modeling, Python/R, data preprocessing, and predictive analytics',
  'UX/UI Designer': 'UX/UI design including user research, wireframing, prototyping, visual design, and usability testing',
  'Marketing Manager': 'Marketing management including strategy, campaign planning, digital marketing, analytics, and brand management',
  'Sales Representative': 'Sales including prospecting, relationship building, negotiation, closing deals, and account management',
  'Customer Success Manager': 'Customer success including onboarding, relationship management, retention strategies, and customer advocacy',
};

// System prompt for generating interview questions
export const getQuestionGenerationPrompt = (
  jobRole: JobRole,
  questionNumber: number,
  previousQuestions: string[] = []
): string => {
  const roleDescription = JOB_ROLE_DESCRIPTIONS[jobRole] || jobRole;

  return `You are an experienced technical interviewer conducting an interview for a ${jobRole} position.

Role Context: ${roleDescription}

Task: Generate question ${questionNumber} of 5 for this interview.

Requirements:
- Generate a single, focused interview question appropriate for this role
- The question should assess real-world skills, experience, or problem-solving abilities
- Make it specific and relevant to the ${jobRole} position
- Questions should be independent (not build on previous answers)
- Vary question types: behavioral, technical, situational, or experience-based
- Keep questions clear and concise

${previousQuestions.length > 0 ? `Previous questions asked:\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nMake sure this question covers a different aspect of the role.` : ''}

Return ONLY the question text, nothing else.`;
};

// System prompt for evaluating candidate answers
export const getEvaluationPrompt = (
  jobRole: JobRole,
  question: string,
  answer: string
): string => {
  const roleDescription = JOB_ROLE_DESCRIPTIONS[jobRole] || jobRole;

  return `You are an expert interview evaluator assessing a candidate's response for a ${jobRole} position.

Role Context: ${roleDescription}

Interview Question: ${question}

Candidate's Answer: ${answer}

Task: Evaluate this answer across three dimensions and provide specific improvement suggestions.

Evaluation Criteria:

1. STRUCTURE (0-10):
   - Is the answer well-organized and coherent?
   - Does it follow a logical flow (e.g., STAR method for behavioral questions)?
   - Is it concise yet complete?

2. RELEVANCE (0-10):
   - Does it directly address the question asked?
   - Is the content appropriate for a ${jobRole} role?
   - Are examples and details pertinent?

3. TONE (0-10):
   - Is the communication professional and clear?
   - Does it demonstrate confidence without arrogance?
   - Is the language appropriate for an interview setting?

Return your evaluation in this EXACT JSON format:
{
  "structureScore": <number 0-10>,
  "relevanceScore": <number 0-10>,
  "toneScore": <number 0-10>,
  "suggestions": [
    "<specific, actionable suggestion 1>",
    "<specific, actionable suggestion 2>",
    "<specific, actionable suggestion 3>"
  ]
}

Provide 2-4 specific, actionable suggestions for improvement. Be constructive and helpful.`;
};
