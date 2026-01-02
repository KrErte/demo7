package ee.arveai.client;

import ee.arveai.common.BaseEntity;
import ee.arveai.company.Company;
import ee.arveai.invoice.Invoice;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Kliendi entity - ettevõtted/isikud, kellele arveid väljastatakse.
 */
@Entity
@Table(name = "clients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Client extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String name;

    @Column(name = "reg_code", length = 20)
    private String regCode;

    @Column(name = "vat_number", length = 20)
    private String vatNumber;

    private String email;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 20)
    private String phone;

    @OneToMany(mappedBy = "client")
    @Builder.Default
    private List<Invoice> invoices = new ArrayList<>();
}
