// The Thai edition of an AI course ("g7-ai-th") shares everything that is not text with the English one
// ("g7-ai"): Prompt Labs, Code Labs, videos and the level map. This turns either id into the English one.
export const aiBase = (courseId: string) => courseId.replace(/^(g\d+-ai)-th$/, "$1");
