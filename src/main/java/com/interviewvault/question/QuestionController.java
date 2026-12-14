package com.interviewvault.question;

import com.interviewvault.category.Category;
import com.interviewvault.category.CategoryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {
    private final QuestionRepository questions;
    private final CategoryRepository categories;
    private final AnswerSanitizer sanitizer;

    public QuestionController(
            QuestionRepository questions,
            CategoryRepository categories,
            AnswerSanitizer sanitizer) {
        this.questions = questions;
        this.categories = categories;
        this.sanitizer = sanitizer;
    }

    @GetMapping
    public List<QuestionResponse> list(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {
        String normalizedSearch = search == null || search.isBlank() ? null : search.trim();
        return questions.search(categoryId, normalizedSearch).stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public QuestionResponse get(@PathVariable Long id) {
        return toResponse(findQuestion(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionResponse create(@Valid @RequestBody QuestionRequest request) {
        Category category = findCategory(request.categoryId());
        InterviewQuestion question = new InterviewQuestion(
                request.title().trim(), sanitizer.sanitize(request.answerHtml()), category);
        return toResponse(questions.save(question));
    }

    @PutMapping("/{id}")
    public QuestionResponse update(@PathVariable Long id, @Valid @RequestBody QuestionRequest request) {
        InterviewQuestion question = findQuestion(id);
        question.setTitle(request.title().trim());
        question.setAnswerHtml(sanitizer.sanitize(request.answerHtml()));
        question.setCategory(findCategory(request.categoryId()));
        return toResponse(questions.save(question));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        questions.delete(findQuestion(id));
    }

    private InterviewQuestion findQuestion(Long id) {
        return questions.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found."));
    }

    private Category findCategory(Long id) {
        return categories.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found."));
    }

    private QuestionResponse toResponse(InterviewQuestion question) {
        return new QuestionResponse(
                question.getId(),
                question.getTitle(),
                question.getAnswerHtml(),
                question.getCategory().getId(),
                question.getCategory().getName(),
                question.getCreatedAt(),
                question.getUpdatedAt());
    }
}
