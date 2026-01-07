import tavily from '../../lib/tavily.js';

/**
 * @param {string} query
 */
export async function fetchSearchResults(query) {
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
            .map(function (item, index) {
                return `
[${index + 1}] Title: ${item.title}
${item.content}
Source: ${item.url}
`;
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
}
