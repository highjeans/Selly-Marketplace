package bham.team.team15.entities;

import bham.team.team15.utils.PaymentMethod;
import jakarta.persistence.*;
import java.util.Date;
import java.util.Set;

@Entity
@Table(name = "offers")
public class Offer {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(nullable = false, updatable = false)
  private long offerId;

  @Column(nullable = false, updatable = true)
  private String message;

  @Temporal(TemporalType.TIMESTAMP)
  private Date madeAt;

  @ElementCollection(targetClass = PaymentMethod.class)
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  Set<PaymentMethod> interests;

  public long getOfferId() {
    return offerId;
  }

  public void setOfferId(long offerId) {
    this.offerId = offerId;
  }

  public String getMessage() {
    return message;
  }

  public void setMessage(String message) {
    this.message = message;
  }

  public Date getMadeAt() {
    return madeAt;
  }

  public void setMadeAt(Date madeAt) {
    this.madeAt = madeAt;
  }

  public Set<PaymentMethod> getInterests() {
    return interests;
  }

  public void setInterests(Set<PaymentMethod> interests) {
    this.interests = interests;
  }
}
