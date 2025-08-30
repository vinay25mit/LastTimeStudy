import { api } from '../services/api';


export const BotController = {
async askBot(prompt: string, context?: { chapterId?: string; subjectId?: string }): Promise<string> {
// Hook this to your AI backend; here it's mocked
const res = await api.post('/bot/ask', { prompt, context });
return res.answer as string;
},
};