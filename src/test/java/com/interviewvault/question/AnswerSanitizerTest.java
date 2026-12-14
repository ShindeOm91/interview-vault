package com.interviewvault.question;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AnswerSanitizerTest {
    private final AnswerSanitizer sanitizer = new AnswerSanitizer();

    @Test
    void keepsAnswerFormattingAndRemovesExecutableMarkup() {
        String sanitized = sanitizer.sanitize(
                "<h3>Key idea</h3><p><strong>Inject</strong> dependencies.</p>"
                        + "<script>alert('x')</script><a href=\"javascript:alert(1)\">unsafe</a>");

        assertThat(sanitized).contains("<h3>Key idea</h3>", "<strong>Inject</strong>");
        assertThat(sanitized).doesNotContain("<script>", "javascript:", "alert(");
    }
}
