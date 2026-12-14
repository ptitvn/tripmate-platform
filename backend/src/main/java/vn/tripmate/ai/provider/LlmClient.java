package vn.tripmate.ai.provider;

public interface LlmClient {
    LlmCompletionResult generateJson(String systemInstruction, String userPrompt);
}
