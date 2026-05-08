import * as aiService from './ai.service.js';

export const judgeSolution = async (req, res) => {
  try {
    const { question_no, solution } = req.body;
    const userId = req.user?.id;

    if (!question_no || !solution) {
      return res.status(400).send({ error: 'question_no and solution are required' });
    }

    const result = await aiService.judgeSolution(question_no, solution, userId);
    res.send(result);
  } catch (err) {
    console.error('AI Judge Error:', err);
    res.status(500).send({ error: err.message });
  }
};
