import supabase from '../../config/supabaseClient.js';

export const insertQuestion = async (payload) => {
  const { data, error } = await supabase
    .from('questions')
    .insert([payload])
    .select();

  if (error) throw error;
  return data;
};

export const fetchAllQuestions = async () => {
  const { data, error } = await supabase
    .from('questions')
    .select('id, question_no, title, question, difficulty, topics, tags');

  if (error) throw error;
  return data;
};

export const fetchQuestionById = async (id) => {
  const { data, error } = await supabase
    .from('questions')
    .select('id, question_no, title, question, difficulty, topics, tags')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const fetchQuestionByQuestionNo = async (question_no) => {
  const { data, error } = await supabase
    .from('questions')
    .select('id, question_no, title, question, difficulty, topics, tags')
    .eq('question_no', question_no)
    .single();

  if (error) throw error;
  return data;
};

export const fetchFullQuestionByQuestionNo = async (question_no) => {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('question_no', question_no)
    .single();

  if (error) throw error;
  return data;
};

export const fetchFullQuestionById = async (id) => {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const fetchByTopic = async (topic) => {
  const { data, error } = await supabase
    .from('questions')
    .select('id, question_no, title, difficulty, topics')
    .contains('topics', [topic]);

  if (error) throw error;
  return data;
};

export const updateQuestionById = async (id, payload) => {
  const { data, error } = await supabase
    .from('questions')
    .update(payload)
    .eq('id', id)
    .select();

  if (error) throw error;
  return data;
};

export const deleteQuestionById = async (id) => {
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};