/** Returns the name of the language based on the language code. */
export function getCodeLanguageName(lang = 'text'): string {
    let name;

    switch (lang.trim().toLowerCase()) {
        default:
            name = lang;
            break;
        case 'cpp':
        case 'c++':
            name = 'C++';
            break;
        case 'go':
        case 'golang':
            name = 'Go';
            break;
        case 'js':
        case 'javascript':
            name = 'JavaScript';
            break;
        case 'ts':
        case 'typescript':
            name = 'TypeScript';
            break;
        case 'md':
        case 'markdown':
            name = 'Markdown';
            break;
        case 'jsx':
            name = 'JavaScript';
            break;
        case 'tsx':
            name = 'TypeScript';
            break;
        case 'json':
            name = 'JSON';
            break;
        case 'xml':
            name = 'XML';
            break;
        case 'java':
            name = 'Java';
            break;
        case 'php':
            name = 'PHP';
            break;
        case 'kt':
        case 'kts':
            name = 'Kotlin';
            break;
        case 'c':
            name = 'C language';
            break;
        case 'm':
        case 'objc':
        case 'objectivec':
            name = 'Objective C';
            break;
        case 'python':
            name = 'Python';
            break;
        case 'solidity':
        case 'sol':
            name = 'Solidity';
            break;
    }

    return name;
}
