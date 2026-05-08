const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface JudgeResponse {
  score: number;
  betterments: string[];
  solution: string;
}

export const judgeSolution = async (question_no: number, solution: string): Promise<JudgeResponse> => {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE_URL}/ai/judge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ question_no, solution }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to judge solution');
  }

  return response.json();
};
