package ee.arveai.invoice;

import ee.arveai.client.Client;
import ee.arveai.common.BaseEntity;
import ee.arveai.company.Company;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcType;
import org.hibernate.dialect.PostgreSQLEnumJdbcType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Arve entity.
 */
@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice extends BaseEntity {

    @Column(name = "invoice_number", nullable = false, length = 50)
    private String invoiceNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "vat_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal vatAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal total = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "invoice_status")
    @JdbcType(PostgreSQLEnumJdbcType.class)
    @Builder.Default
    private InvoiceStatus status = InvoiceStatus.DRAFT;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "xml_content", columnDefinition = "TEXT")
    private String xmlContent;

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("lineNumber ASC")
    @Builder.Default
    private List<InvoiceLine> lines = new ArrayList<>();

    /**
     * Lisab arve rea ja arvutab summad ümber.
     */
    public void addLine(InvoiceLine line) {
        lines.add(line);
        line.setInvoice(this);
        recalculateTotals();
    }

    /**
     * Eemaldab arve rea ja arvutab summad ümber.
     */
    public void removeLine(InvoiceLine line) {
        lines.remove(line);
        line.setInvoice(null);
        recalculateTotals();
    }

    /**
     * Arvutab arve kogusummad ridade põhjal.
     */
    public void recalculateTotals() {
        this.subtotal = lines.stream()
                .map(InvoiceLine::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        this.vatAmount = lines.stream()
                .map(line -> line.getTotal()
                        .multiply(line.getVatRate())
                        .divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        this.total = this.subtotal.add(this.vatAmount);
    }
}
