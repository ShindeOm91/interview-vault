package com.interviewvault.question;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestionRepository extends JpaRepository<InterviewQuestion, Long> {
    long countByCategory_Id(Long categoryId);
    boolean existsByCategory_Id(Long categoryId);

    @Query("""
            select q from InterviewQuestion q
            join fetch q.category
            where (:categoryId is null or q.category.id = :categoryId)
              and (:search is null
                   or lower(q.title) like lower(concat('%', :search, '%'))
                   or lower(q.answerHtml) like lower(concat('%', :search, '%'))
                   or lower(q.category.name) like lower(concat('%', :search, '%')))
            order by q.updatedAt desc
            """)
    List<InterviewQuestion> search(
            @Param("categoryId") Long categoryId,
            @Param("search") String search);

    @Override
    @Query("select q from InterviewQuestion q join fetch q.category where q.id = :id")
    java.util.Optional<InterviewQuestion> findById(@Param("id") Long id);
}
