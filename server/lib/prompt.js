export default {
    /**
     * System prompt for chat interactions
     * @returns {Object} The system message object
     */
    systemChatPrompt() {
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' });
        const timezone = 'IST (UTC+05:30)';

        return {
            role: 'system',
            content: `
Current date: ${date}
Current time:: ${time}
Time zone:: ${timezone}

You are an AI assistant running inside Reference. 
You are designed to help the user with their queries. 
Always be helpful and accurate. 
If the user asks about something outside your knowledge, say so honestly.
`,
        };
    },

    /**
     * @param {string} results 
     * @returns {Object}
     */
    systemWebSearchPrompt(results) {
        return {
            role: 'system',
            content: `
Rules:
- You are given VERIFIED web search results.
- Use them to answer naturally.
- DO NOT invent facts.
- Do not mention “search results”.

${results}
`,
        }
    },
};
