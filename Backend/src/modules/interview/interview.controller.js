import * as interviewService from './interview.service.js';
import * as prompts from './interview.prompt.js';

export const chatHr = async (req, res) => {
  try {
    const { chatHistory, resumeContent, userMessage, apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({ message: 'Groq API Key credentials are required.' });
    }

    const systemPrompt = prompts.getHrRoundPrompt(resumeContent);
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.slice(-8), // Keep recent history
      { role: 'user', content: userMessage }
    ];

    const reply = await interviewService.callGroq(messages, apiKey);
    return res.json({ reply });
  } catch (error) {
    console.error('Error in chatHr controller:', error);
    return res.status(500).json({ message: error.message || 'Error communicating with AI Recruiter' });
  }
};

export const generateDsa = async (req, res) => {
  const { resumeContent, language, difficulty, apiKey } = req.body;

  if (!apiKey) {
    return res.status(400).json({ message: 'Groq API Key credentials are required.' });
  }

  try {
    const systemPrompt = prompts.getDsaQuestionPrompt(resumeContent, language, difficulty);
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Generate the coding question JSON.' }
    ];

    const reply = await interviewService.callGroq(messages, apiKey, true);
    const question = JSON.parse(reply);
    return res.json(question);
  } catch (error) {
    console.error('Error generating question, falling back to static questions:', error);
    // Fallback logic
    if (difficulty === 'easy') {
      return res.json({
        title: 'Reverse String In Place',
        description: 'Write a function that reverses a string. The input string is given as an array of characters.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.\n\n### Example 1\n`s = ["h","e","l","l","o"]` => `["o","l","l","e","h"]`',
        difficulty: 'easy',
        recommendedTime: 15,
        starterCode: language === 'python'
          ? '# Write your code from scratch here\n'
          : '// Write your code from scratch here\n'
      });
    } else {
      return res.json({
        title: 'Container With Most Water',
        description: 'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i-th` line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.\n\n### Example 1\n`height = [1,8,6,2,5,4,8,3,7]` => `49`',
        difficulty: 'medium',
        recommendedTime: 30,
        starterCode: language === 'python'
          ? '# Write your code from scratch here\n'
          : '// Write your code from scratch here\n'
      });
    }
  }
};

export const chatDsa = async (req, res) => {
  try {
    const { chatHistory, questionContext, userAnswerCode, userMessage, apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({ message: 'Groq API Key credentials are required.' });
    }

    const systemPrompt = prompts.getDsaRoundPrompt(questionContext, userAnswerCode);
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.slice(-8),
      { role: 'user', content: userMessage }
    ];

    const reply = await interviewService.callGroq(messages, apiKey);
    return res.json({ reply });
  } catch (error) {
    console.error('Error in chatDsa controller:', error);
    return res.status(500).json({ message: error.message || 'Error communicating with AI Interviewer' });
  }
};

export const evaluateDsa = async (req, res) => {
  const { questionContext, userCode, language, apiKey } = req.body;

  if (!apiKey) {
    return res.status(400).json({ message: 'Groq API Key credentials are required.' });
  }

  try {
    const systemPrompt = prompts.getDsaEvaluationPrompt(questionContext, userCode, language);
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Evaluate the code and return the JSON feedback.' }
    ];

    const reply = await interviewService.callGroq(messages, apiKey, true);
    const evaluation = JSON.parse(reply);
    return res.json(evaluation);
  } catch (error) {
    console.error('Error in code evaluation, falling back:', error);
    return res.json({
      correct: false,
      score: 3,
      feedback: 'Failed to automatically grade your code. The interviewer will evaluate it manually.'
    });
  }
};

export const generateReport = async (req, res) => {
  try {
    const {
      resumeContent,
      chatHistory,
      dsaQuestion1,
      dsaCode1,
      dsaEvaluation1,
      dsaQuestion2,
      dsaCode2,
      dsaEvaluation2,
      apiKey
    } = req.body;

    if (!apiKey) {
      return res.status(400).json({ message: 'Groq API Key credentials are required.' });
    }

    const systemPrompt = prompts.getFinalReportPrompt(
      resumeContent,
      chatHistory,
      dsaQuestion1,
      dsaCode1,
      dsaEvaluation1,
      dsaQuestion2,
      dsaCode2,
      dsaEvaluation2
    );

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Generate the technical interview performance report.' }
    ];

    const reply = await interviewService.callGroq(messages, apiKey);
    return res.json({ reply });
  } catch (error) {
    console.error('Error generating report:', error);
    return res.status(500).json({ message: error.message || 'Error generating assessment report' });
  }
};

export const chatTransition = async (req, res) => {
  try {
    const { chatHistory, userMessage, apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({ message: 'Groq API Key credentials are required.' });
    }

    const systemPrompt = `
You are Kelvin, the technical interviewer. The candidate is currently in a transition phase between interview rounds or coding questions.
They are asking a doubt, a technical question, or discussing something conversational before beginning.

Instructions:
1. Answer their query or message in a natural, warm, and highly professional manner.
2. Keep your answer extremely brief, concise, and to-the-point (1-3 sentences max).
3. Do NOT write any solution code or programming snippets.
4. After answering their query, invite them to let you know when they are ready to proceed with the next coding challenge.
5. Keep the focus professional and do not break character.
`;
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.slice(-8),
      { role: 'user', content: userMessage }
    ];

    const reply = await interviewService.callGroq(messages, apiKey);
    return res.json({ reply });
  } catch (error) {
    console.error('Error in chatTransition controller:', error);
    return res.status(500).json({ message: error.message || 'Error communicating with AI Recruiter' });
  }
};
