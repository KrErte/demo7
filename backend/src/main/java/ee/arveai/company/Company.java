package ee.arveai.company;

import ee.arveai.client.Client;
import ee.arveai.common.BaseEntity;
import ee.arveai.invoice.Invoice;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Ettevõtte entity - kasutaja enda ettevõte, kelle nimel arveid väljastatakse.
 */
@Entity
@Table(name = "companies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(name = "reg_code", nullable = false, unique = true, length = 20)
    private String regCode;

    @Column(name = "vat_number", length = 20)
    private String vatNumber;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "bank_account", length = 34)
    private String bankAccount;

    @Column(name = "bank_name", length = 100)
    private String bankName;

    private String email;

    @Column(length = 20)
    private String phone;

    @OneToMany(mappedBy = "company", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Client> clients = new ArrayList<>();

    @OneToMany(mappedBy = "company", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Invoice> invoices = new ArrayList<>();
}
