package vn.tripmate.ai.provider;

public record LlmCompletionResult(
    String rawContent,
    String provider,
    String model,
    Integer inputTokens,
    Integer outputTokens,
    long latencyMs
) {}
