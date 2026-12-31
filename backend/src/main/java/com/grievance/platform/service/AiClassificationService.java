
package com.grievance.platform.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.grievance.platform.dto.ComplaintDtos.Classification;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;

@Service
public class AiClassificationService {

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-3.5-flash-lite}")
    private String model;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Classification classify(String title, String description) {

        String text = (title + " " + description).toLowerCase();

        // Default rule-based classification
        String category = "Other";
        String dept = "General Administration";

        if (has(text, "water", "pipeline", "leak",
                "drainage", "sewage")) {
            category = "Water & Sanitation";
            dept = "Water Supply & Sanitation";

        } else if (has(text, "garbage", "waste", "clean",
                "dustbin", "manhole", "sewer", "sewerage")) {
            category = "Sanitation";
            dept = "Municipal Sanitation";

        } else if (has(text, "light", "electricity",
                "streetlight", "power")) {
            category = "Electricity";
            dept = "Electrical Department";

        } else if (has(text, "road", "pothole", "street", "footpath")) {
            category = "Roads";
            dept = "Public Works Department";

        } else if (has(text, "noise", "pollution", "smoke")) {
            category = "Environment";
            dept = "Environment Department";
        }

        // Default priority
        String priority = has(text,
                "urgent", "danger", "accident",
                "open manhole", "emergency")
                ? "HIGH"
                : has(text, "minor", "small", "request")
                ? "LOW"
                : "MEDIUM";

        String summary = description.length() > 240
                ? description.substring(0, 237) + "..."
                : description;

        String reason =
                "Initial rule-based classification; an AI provider can be configured for richer analysis.";

        // Use rule-based fallback if API key is missing
        if (apiKey == null || apiKey.isBlank()) {
            return new Classification(
                    category,
                    priority,
                    dept,
                    summary,
                    "Gemini API key is missing; rule-based fallback used."
            );
        }

        try {

            String prompt = """
                    Classify the following civic complaint.

                    Return ONLY valid JSON with these five fields:
                    category, priority, department, summary, reason.

                    Priority must be exactly LOW, MEDIUM, or HIGH.
                    Choose an appropriate civic department.
                    Keep the summary concise.
                    Do not include Markdown or code fences.

                    Complaint title: %s
                    Complaint description: %s
                    """.formatted(title, description);

            // Gemini request with JSON response configuration
            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of(
                                    "parts", List.of(
                                            Map.of("text", prompt)
                                    )
                            )
                    ),
                    "generationConfig", Map.of(
                            "responseMimeType", "application/json"
                    )
            );

            Map<?, ?> result = restClient.post()
                    .uri("https://generativelanguage.googleapis.com/v1beta/models/"
                            + model + ":generateContent?key=" + apiKey)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (result == null) {
                throw new IllegalStateException(
                        "Gemini returned an empty response."
                );
            }

            // Extract candidates
            Object candidatesObject = result.get("candidates");

            if (!(candidatesObject instanceof List<?> candidates)
                    || candidates.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini response does not contain candidates."
                );
            }

            if (!(candidates.get(0) instanceof Map<?, ?> candidate)) {
                throw new IllegalStateException(
                        "Invalid Gemini candidate."
                );
            }

            if (!(candidate.get("content") instanceof Map<?, ?> content)) {
                throw new IllegalStateException(
                        "Gemini response content is missing."
                );
            }

            if (!(content.get("parts") instanceof List<?> parts)
                    || parts.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini response parts are missing."
                );
            }

            if (!(parts.get(0) instanceof Map<?, ?> part)) {
                throw new IllegalStateException(
                        "Invalid Gemini response part."
                );
            }

            Object responseText = part.get("text");

            if (responseText == null
                    || String.valueOf(responseText).isBlank()) {
                throw new IllegalStateException(
                        "Gemini returned empty classification text."
                );
            }

            String output = String.valueOf(responseText).trim();

            // Parse JSON response
            Map<String, Object> aiResult = objectMapper.readValue(
                    output,
                    new TypeReference<Map<String, Object>>() {}
            );

            // Validate priority
            String aiPriority = getValue(
                    aiResult, "priority", priority
            ).toUpperCase();

            if (!List.of("LOW", "MEDIUM", "HIGH").contains(aiPriority)) {
                aiPriority = priority;
            }

            // Extract AI classification
            String aiCategory = getValue(
                    aiResult, "category", category
            );

            String aiDepartment = getValue(
                    aiResult, "department", dept
            );

            String aiSummary = getValue(
                    aiResult, "summary", summary
            );

            String aiReason = getValue(
                    aiResult, "reason",
                    "Gemini AI classification"
            );

            System.out.println("Gemini classification successful.");
            System.out.println("Category: " + aiCategory);
            System.out.println("Priority: " + aiPriority);
            System.out.println("Department: " + aiDepartment);

            return new Classification(
                    aiCategory,
                    aiPriority,
                    aiDepartment,
                    aiSummary,
                    aiReason
            );

        } catch (RestClientResponseException e) {

            // Log HTTP errors without exposing the API key
            String errorBody = e.getResponseBodyAsString()
                    .replace(apiKey, "[REDACTED]");

            System.err.println(
                    "Gemini HTTP error: " + e.getStatusCode()
            );

            System.err.println(
                    "Gemini error response: " + errorBody
            );

            reason = "Gemini API request failed; rule-based fallback used.";

        } catch (Exception e) {

            String errorMessage = String.valueOf(e.getMessage())
                    .replace(apiKey, "[REDACTED]");

            System.err.println(
                    "Gemini error type: " + e.getClass().getName()
            );

            System.err.println(
                    "Gemini error message: " + errorMessage
            );

            reason = "Gemini response invalid or unavailable; rule-based fallback used.";
        }

        // Safe fallback if Gemini fails
        return new Classification(
                category,
                priority,
                dept,
                summary,
                reason
        );
    }

    private String getValue(
            Map<String, Object> result,
            String key,
            String defaultValue
    ) {
        Object value = result.get(key);

        if (value == null || String.valueOf(value).isBlank()) {
            return defaultValue;
        }

        return String.valueOf(value).trim();
    }

    private boolean has(String text, String... words) {

        for (String word : words) {
            if (text.contains(word)) {
                return true;
            }
        }

        return false;
    }
}
