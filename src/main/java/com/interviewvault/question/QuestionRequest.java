package com.interviewvault.question;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank @Size(max = 180) String title,
        @NotBlank String answerHtml,
        @NotNull Long categoryId
) {
}
