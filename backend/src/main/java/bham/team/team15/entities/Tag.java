package bham.team.team15.entities;

import java.util.Comparator;
import jakarta.persistence.Column;

/**
 * Tag: a tag that can be applied to a product (eg: "laptop", "as-new", "ps5").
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

    /// https://en.wikipedia.org/wiki/Levenshtein_distance
    public int levenshteinDistance(Tag other) {
        final var n = this.getTagName().length();
        final var m = other.getTagName().length();

        // Trivial Cases
        if (n == 0)
            return m;
        if (m == 0)
            return n;

        int[] prev = new int[m + 1], curr = new int[m + 1];
        for (int i = 0; i < prev.length; i++)
            prev[i] = i;

        for (int i = 0; i < n; i++) {
            curr[0] = i + 1;
            for (int j = 0; j < m; j++) {
                final int substituteCost;
                if (this.getTagName().charAt(i) == other.getTagName().charAt(j)) {
                    substituteCost = prev[j];
                } else {
                    substituteCost = prev[j] + 1;
                }

                final int delInsCost = Math.min(prev[j + 1] + 1, curr[j] + 1);
                curr[j + 1] = Math.min(substituteCost, delInsCost);
            }

            prev = curr.clone();
        }

        return prev[m];
    }

    /**
     * Most similar (and highest popularity) tags at the start of the list.
     * 
     * @return A {@link Comparator} used to sort a list of tags.
     */
    public Comparator<Tag> byRecomendation() {
        return (l, r) -> {
            // This might need memoization.
            final var dl = l.levenshteinDistance(this);
            final var dr = r.levenshteinDistance(this);

            // Tags with the same distance are ranked by popularity.
            if (dl == dr) {
                // Popularity ascending
                return -l.getPopularity().compareTo(r.getPopularity());
            }

            // Distance descending
            return Integer.compare(dl, dr);
        };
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

        if (!(obj instanceof Tag)) {
            return false;
        }

        final var other = (Tag) obj;

        return other.getTagName().equalsIgnoreCase(this.getTagName());
    }

    @Override
    public String toString() {
        return this.getTagName();
    }

}
