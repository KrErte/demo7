package ee.arveai.invoice;

/**
 * Arve staatused.
 */
public enum InvoiceStatus {
    DRAFT,      // Mustand
    SENT,       // Saadetud
    PAID,       // Makstud
    OVERDUE,    // Üleaegne
    CANCELLED   // Tühistatud
}
