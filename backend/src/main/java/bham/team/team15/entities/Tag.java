package bham.team.team15.entities;

import jakarta.persistence.Column;

/**
 * Tag: a tag that can be applied to a product (eg: "laptop", "as-new", "ps5").
 *
 */
public class Tag {
    /**
     * The actual text of the tag (eg: "laptop")
     */
    @Column(length = 20, nullable = false, unique = true)
    private String tagName;

    /**
     * The {@link popularity} of a tag is the number of products that are tagged
     * with it.
     *
     * This is stored in the database because when the number of products is very
     * large it will become very expensive to compute.
     */
    @Column(nullable = false)
    private Long popularity = 0l;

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

        if (!(obj instanceof Tag)) {
            return false;
        }

        final var other = (Tag) obj;

        return other.getTagName().equals(this.getTagName());
    }

}
