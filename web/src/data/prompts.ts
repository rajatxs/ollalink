type PromptTemplate = Record<string, string[]>;

export const promptTemplates: PromptTemplate = {
    create: [
        'Write a short story about a robot discovering human emotions.',
        'Create a character profile for a morally complex villain.',
        'Draft a motivational speech for a startup founder.',
        'Write a poem about loneliness in a futuristic city.',
        "Generate a plot outline for a sci-fi novel set after humanity's collapse.",
    ],
    explore: [
        'Explain quantum computing in simple terms.',
        'How does the internet work from request to response?',
        'What are the key differences between SQL and NoSQL databases?',
        'Explain blockchain without using financial jargon.',
        'How did large language models evolve over time?',
    ],
    code: [
        'Explain this JavaScript error and how to fix it.',
        'Write a REST API using Fastify and PostgreSQL.',
        'Refactor this function to be more readable and efficient.',
        'Explain the difference between streaming and non-streaming AI responses.',
        'Design a database schema for a chat application.',
    ],
    learn: [
        'Create a 7-day plan to learn TypeScript.',
        'Teach me system design fundamentals with examples.',
        'Explain React Server Components step by step.',
        "Help me understand async/await like I'm new to JavaScript.",
        'Create a roadmap to become a backend developer.',
    ],
};
