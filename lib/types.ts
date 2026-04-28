export type TokenColor =
    | 'anchor'
    | 'group'
    | 'class'
    | 'quant'
    | 'literal'
    | 'special'
    | 'flag';

export interface RegexPart {
    token: string;
    color: TokenColor;
    description: string;
}

export interface RegexResult {
    regex: string;
    flags: string;
    parts: RegexPart[];
    summary?: string;
}

export type RegexLang =
    | 'js'
    | 'ts'
    | 'python'
    | 'java'
    | 'csharp'
    | 'cpp'
    | 'c'
    | 'go'
    | 'ruby'
    | 'kotlin'
    | 'swift';

export interface RegexLibraryExamples {
    js?: string;
    ts?: string;
    python?: string;
    java?: string;
    csharp?: string;
    cpp?: string;
    c?: string;
    go?: string;
    ruby?: string;
    kotlin?: string;
    swift?: string;
}

export interface RegexLibraryEntry {
    id: string;
    name: string;
    category: string;
    pattern: string;
    flags?: string;
    description: string;
    useCase: string;
    tags: string[];
    examples: RegexLibraryExamples;
}
