package bham.team.team15.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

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

    /**
     * The popularity of a tag is the number of products that are tagged
     * with it.
     * <p>
     * This is stored in the database because when the number of products is very
     * large it will become very expensive to compute.
     */
    @Column(nullable = false)
    private Long popularity = 0L;

    protected Tag() {}

    /**
     * WARNING: Does not check if this is a valid/unique tag.
     * Catch ConstraintViolationException whenever you save a Tag created in this way.
     * @param tagName The name of the tag.
     */
    public Tag(String tagName) {
        this.tagName = tagName;
        this.popularity = 1L;
    }

    public String getTagName() {
        return tagName;
    }

    public void setTagName(final String tag) {
        this.tagName = tag;
    }

    public Long getPopularity() {
        return popularity;
    }

    public void setPopularity(final Long popularity) {
        this.popularity = popularity;
    }

    @Override
    /// Two tags are equal if their tagName is equal.
    public boolean equals(Object obj) {
        if (obj == this) {
            return true;
        }

        if (!(obj instanceof Tag other)) {
            return false;
        }

        return other.getTagName().equalsIgnoreCase(this.getTagName());
    }

    @Override
    public String toString() {
        return this.getTagName();
    }

}
