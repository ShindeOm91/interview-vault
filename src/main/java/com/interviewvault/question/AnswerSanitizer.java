package com.interviewvault.question;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.stereotype.Component;

@Component
public class AnswerSanitizer {
    private static final Safelist ALLOWED_HTML = Safelist.basic()
            .addTags("p", "h2", "h3", "blockquote", "pre", "code", "hr")
            .addProtocols("a", "href", "http", "https", "mailto");

    public String sanitize(String html) {
        return Jsoup.clean(html, ALLOWED_HTML);
    }
}
