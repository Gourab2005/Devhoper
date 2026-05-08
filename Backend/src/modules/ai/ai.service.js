import * as questionService from '../questions/question.service.js';
import { getJudgePrompt } from './ai.prompt.js';
import { addSolvedQuestion } from '../streak/streak.service.js';

const getGroqKeys = () => [process.env.GROQ_API_01, process.env.GROQ_API_02].filter(Boolean);
let keyIndex = 0;

const getNextApiKey = () => {
  const keys = getGroqKeys();
  if (keys.length === 0) throw new Error('No Groq API keys found in environment variables');
  const key = keys[keyIndex];
  keyIndex = (keyIndex + 1) % keys.length;
  return key;
};

export const judgeSolution = async (questionNo, userSolution, userId) => {
  // 1. Fetch full question (including answer)
  const fullQuestion = await questionService.getFullQuestionByNo(questionNo);
  if (!fullQuestion) {
    throw new Error('Question not found');
  }

  const { question, answer: referenceSolution } = fullQuestion;

  // 2. Prepare prompt
  const prompt = getJudgePrompt(question, referenceSolution, userSolution);

  // 3. Call Groq API cyclicly
  const apiKey = getNextApiKey();

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Groq API Error: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  
  try {
    const aiResult = JSON.parse(content);

    // Record streak if score > 5 and user is authenticated
    if (userId && aiResult.score > 5) {
      try {
        await addSolvedQuestion(userId, questionNo);
      } catch (streakErr) {
        // Don't fail the whole request if streak update fails
        console.error('Streak update failed:', streakErr.message);
      }
    }

    return {
      ...aiResult,
      solution: referenceSolution
    };
  } catch (err) {
    console.error('Failed to parse AI response:', content);
    throw new Error('AI returned an invalid response format');
  }
};
