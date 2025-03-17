package bham.team.team15.entities;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.StdSerializer;
import jakarta.persistence.*;
import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import jakarta.validation.constraints.Positive;
import org.springframework.lang.NonNull;

import static java.lang.annotation.ElementType.*;

import java.io.IOException;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.util.Set;
import java.util.Objects;

/**
 * Tag: a tag that can be applied to a product (eg: "laptop", "as-new", "ps5").
 */
@Entity
@JsonSerialize(using = Tag.TagSerializer.class)
public class Tag {
    /**
     * The actual text of the tag (eg: "laptop")
     */
    @Id
    @Column(nullable = false, updatable = false,length = 20) // Should match the number in the regex
    private @TagName String name;

    /**
     * The popularity of a tag is the number of products that are tagged
     * with it.
     * <p>
     * This is stored in the database because when the number of products is very
     * large it will become very expensive to compute.
     */
    @Positive
    @Column(nullable = false)
    private Long popularity = 1L;

    @ManyToMany(mappedBy = "tags", fetch = FetchType.LAZY)
    @Transient
    private Set<Listing> listings;

    protected Tag() {
    }

    public Tag(@TagName String name) {
        this.name = name;
    }

    public @TagName String getTagName() {
        return this.name;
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

    public Set<Listing> getListings() {
        return listings;
    }

    public void setListings(Set<Listing> listings) {
        this.listings = listings;
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(getTagName());
    }

    @Override
    public String toString() {
        return this.getTagName();
    }

    public static final String TAG_NAME_REGEX = "^[a-z0-9-]{3,20}$";

    /**
     * Add this annotation to a string to force it to be a valid tag name.
     */
    @Target({FIELD, PARAMETER, CONSTRUCTOR, METHOD, TYPE_USE})
    @Retention(RetentionPolicy.RUNTIME)
    @Constraint(validatedBy = {TagNameValidator.class})
    public @interface TagName {
        String message() default "Invalid tag name.";

        Class<?>[] groups() default {};

        Class<? extends Payload>[] payload() default {};
    }

    public static class TagNameValidator implements ConstraintValidator<TagName, String> {
        @Override
        public boolean isValid(String s, ConstraintValidatorContext constraintValidatorContext) {
            return s != null && s.matches(TAG_NAME_REGEX);
        }
    }

    public static class TagSerializer extends StdSerializer<Tag> {
        public TagSerializer() {
            this(null);
        }
        public TagSerializer(Class<Tag> t) {
            super(t);
        }
        @Override
        public void serialize(Tag tag, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
            jsonGenerator.writeString(tag.getTagName());
        }
    }
}
