/** Returns a random greeting message */
export function getRandomGreetingMessage(): string {
    const messages = ['How can I help you today?', 'What do you need help with?', 'How can I make your day better?', "What's on your mind?"];

    const index = Math.floor(Math.random() * messages.length);
    const [selectedMessage] = messages.splice(index, 1);
    return selectedMessage;
}
