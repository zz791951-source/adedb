import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';
const API_KEY = 'your-api-key-here';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  },
});

async function exampleOpenAI() {
  console.log('Example 1: OpenAI Chat');
  try {
    const response = await client.post('/api/v1/chat', {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'user', content: 'Hello! Tell me a joke.' },
      ],
      temperature: 0.7,
    });
    console.log('Response:', response.data);
  } catch (error: any) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function exampleAnthropic() {
  console.log('\nExample 2: Anthropic Claude');
  try {
    const response = await client.post('/api/v1/chat', {
      provider: 'anthropic',
      model: 'claude-3-sonnet-20240229',
      messages: [
        { role: 'user', content: 'Explain quantum computing in simple terms.' },
      ],
      max_tokens: 500,
    });
    console.log('Response:', response.data);
  } catch (error: any) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function exampleGoogleAI() {
  console.log('\nExample 3: Google Gemini');
  try {
    const response = await client.post('/api/v1/chat', {
      provider: 'google',
      model: 'gemini-pro',
      messages: [
        { role: 'user', content: 'What are the benefits of TypeScript?' },
      ],
    });
    console.log('Response:', response.data);
  } catch (error: any) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function exampleDirectProxy() {
  console.log('\nExample 4: Direct Proxy');
  try {
    const response = await client.post('/api/v1/proxy/v1/chat/completions?provider=openai', {
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'user', content: 'Generate a haiku about coding.' },
      ],
    });
    console.log('Response:', response.data);
  } catch (error: any) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function exampleHealthCheck() {
  console.log('\nExample 5: Health Check');
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    console.log('Health:', response.data);
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

async function exampleStreaming() {
  console.log('\nExample 6: Streaming (if supported)');
  try {
    const response = await client.post('/api/v1/chat', {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'user', content: 'Count from 1 to 10.' },
      ],
      stream: true,
    });
    console.log('Stream response:', response.data);
  } catch (error: any) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function runAllExamples() {
  await exampleHealthCheck();
  await exampleOpenAI();
  await exampleAnthropic();
  await exampleGoogleAI();
  await exampleDirectProxy();
  await exampleStreaming();
}

if (require.main === module) {
  runAllExamples().catch(console.error);
}

export {
  exampleOpenAI,
  exampleAnthropic,
  exampleGoogleAI,
  exampleDirectProxy,
  exampleHealthCheck,
  exampleStreaming,
};
