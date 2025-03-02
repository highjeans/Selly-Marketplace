package bham.team.team15.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "offers")
public class Offer {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(nullable = false, updatable = false)
  private long offerId;

  private String message = "";

  // private Collection<PaymentMethod> paymentMethod;
}
