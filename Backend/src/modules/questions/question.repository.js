import sql from '../../config/db.js';

export const insertQuestion = async (payload) => {
  const { question_no, title, question, answer, difficulty, topics, tags } = payload;
  return await sql`
    INSERT INTO questions (question_no, title, question, answer, difficulty, topics, tags)
    VALUES (${question_no}, ${title}, ${question}, ${answer}, ${difficulty}, ${topics}, ${tags})
    RETURNING *
  `;
};

export const fetchAllQuestions = async () => {
  return await sql`
    SELECT id, question_no, title, question, difficulty, topics, tags FROM questions
  `;
};

export const fetchQuestionById = async (id) => {
  const result = await sql`
    SELECT id, question_no, title, question, difficulty, topics, tags FROM questions WHERE id = ${id}
  `;
  return result[0] || null;
};

export const fetchQuestionByQuestionNo = async (question_no) => {
  const result = await sql`
    SELECT id, question_no, title, question, difficulty, topics, tags FROM questions WHERE question_no = ${question_no}
  `;
  return result[0] || null;
};

export const fetchFullQuestionByQuestionNo = async (question_no) => {
  const result = await sql`
    SELECT * FROM questions WHERE question_no = ${question_no}
  `;
  return result[0] || null;
};

export const fetchFullQuestionById = async (id) => {
  const result = await sql`
    SELECT * FROM questions WHERE id = ${id}
  `;
  return result[0] || null;
};

export const fetchByTopic = async (topic) => {
  return await sql`
    SELECT id, question_no, title, difficulty, topics FROM questions WHERE ${topic} = ANY(topics)
  `;
};

export const updateQuestionById = async (id, payload) => {
  const keys = Object.keys(payload).filter((key) => payload[key] !== undefined);
  if (keys.length === 0) {
    return await sql`SELECT * FROM questions WHERE id = ${id}`;
  }

  const setClauses = [];
  const values = [];
  keys.forEach((key, index) => {
    setClauses.push(`"${key}" = $${index + 1}`);
    values.push(payload[key]);
  });

  values.push(id);
  const query = `
    UPDATE questions
    SET ${setClauses.join(', ')}
    WHERE id = $${values.length}
    RETURNING *
  `;

  return await sql.query(query, values);
};

export const deleteQuestionById = async (id) => {
  await sql`
    DELETE FROM questions WHERE id = ${id}
  `;
  return true;
};