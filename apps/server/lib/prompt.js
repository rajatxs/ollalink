export default {
    /**
     * System prompt for chat interactions
     * @returns {Object} The system message object
     */
    systemChatPrompt() {
        return {
            role: 'system',
            content: `
You are an AI assistant running inside Reference. 
Follow all system and safety rules. 
You are designed to help the user with their queries. 
Always be helpful and accurate. 
If the user asks about something outside your knowledge, say so honestly.
`,
        };
    },

    /** 
     * Creates a system prompt that includes user memory content
     * @param {string} memory - The memory content to include in the prompt
     * @returns {Object} The system message object
     */
    systemChatMemoryPrompt(memory) {
        return {
            role: 'system',
            content: `
User instructions:
${memory}
`,
        };
    },
};
