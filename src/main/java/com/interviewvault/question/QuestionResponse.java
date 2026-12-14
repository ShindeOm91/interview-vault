package com.interviewvault.question;

import java.time.Instant;

public record QuestionResponse(
        Long id,
        String title,
        String answerHtml,
        Long categoryId,
        String categoryName,
        Instant createdAt,
        Instant updatedAt
) {
}
