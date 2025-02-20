package bham.team.team15.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.lang.NonNull;

import java.util.Objects;

/**
 * Tag: a tag that can be applied to a product (eg: "laptop", "as-new", "ps5").
 */
@Entity
public class Tag {
    /**
     * The actual text of the tag (eg: "laptop")
     */
    @Column(length = 20, nullable = false, updatable = false)
    @Id
    private String tagName;
    @EmbeddedId
    private @Valid TagName tagName;

    /**
     * The popularity of a tag is the number of products that are tagged
     * with it.
     * <p>
     * This is stored in the database because when the number of products is very
     * large it will become very expensive to compute.
     */
    @Column(nullable = false)
    private Long popularity = 0L;

    protected Tag() {
    }

    /**
     * @param tagName The name of the tag.
     */
    public Tag(@Valid TagName tagName) {
        this.tagName = tagName;
        this.popularity = 1L;
    }

    public TagName getTagName() {
        return tagName;
    }

    public void setTagName(final @Valid TagName tag) {
        this.tagName = tag;
    }

    public Long getPopularity() {
        return popularity;
    }

    public void setPopularity(@NonNull final Long popularity) {
        this.popularity = popularity;
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Tag tag)) return false;
        return Objects.equals(getTagName(), tag.getTagName());
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(getTagName());
    }

    @Override
    public String toString() {
        return this.getTagName().toString();
    }

    @Embeddable
    public record TagName(
            @NotBlank
            @NonNull
            @Pattern(regexp = TAG_NAME_REGEX)
            @Column(nullable = false, updatable = false, length = 20)
            String name) {
        public static final String TAG_NAME_REGEX = "^[a-z0-9-]{3,20}$";
        public static final String TAG_PARAM_NAME = "tag";

        @Override
        public boolean equals(Object o) {
            if (!(o instanceof TagName(String other_name))) return false;
            return Objects.equals(name(), other_name);
        }

        @Override
        public int hashCode() {
            return Objects.hashCode(name());
        }

        @Override
        public String toString() {
            return name;
        }
    }
}
