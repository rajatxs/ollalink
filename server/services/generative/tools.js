import { tool } from 'ai';
import { z } from 'zod';
import tavily from '../../lib/tavily.js';

/** Web search tool for fetching information from the web */
export const webSearchTool = tool({
    description: 'Search the web for information. Use this tool when you need current information, facts, news, or when you want to verify information.',
    inputSchema: z.object({
        query: z.string().min(1).max(500).describe('The search query to use. Be specific and concise for better results.'),
    }),
    outputSchema: z.object({
        query: z.string().describe('The search query that was executed'),
        answer: z.string().nullable().describe('Direct answer summary provided by search provider for the search query'),
        resultCount: z.number().int().nonnegative().describe('Total number of search results returned'),
        content: z.string().describe('Formatted search results containing titles, URLs, content snippets, and relevance scores'),
        sources: z
            .array(
                z.object({
                    id: z.int().default(0).describe('Source index'),
                    title: z.string().describe('Source title'),
                    description: z.string().describe('Source description'),
                    url: z.string().describe('Source URL'),
                }),
            )
            .default([])
            .describe('List of sources'),
    }),
    async execute({ query }) {
        // Search for results
        const response = await tavily.search(query, {
            maxResults: 5,
        });

        const output = {
            query: response.query,
            answer: response.answer || null,
            resultCount: response.results.length,

            // Format content
            content: response.results
                .map(function (res, index) {
                    return `[${index + 1}] Title: ${res.title}\nURL: ${res.url}\nContent: ${res.content}`;
                })
                .join('\n\n'),

            // Format sources
            sources: response.results.map(function (item, index) {
                return {
                    id: index + 1,
                    title: item.title,
                    description: item.content,
                    url: item.url,
                };
            }),
        };

        return output;
    },
});
