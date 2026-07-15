/**
 * Service to communicate with the Groq API on behalf of the candidate.
 */

export const callGroq = async (messages, apiKey, jsonMode = false) => {
  if (!apiKey) {
    throw new Error('API Credentials Key is required to call Groq service.');
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: jsonMode ? 1500 : 500,
        response_format: jsonMode ? { type: 'json_object' } : undefined
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Groq API returned status ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Error in Groq Interview Service:', error);
    throw new Error(error.message || 'Failed to communicate with AI Interviewer');
  }
};
