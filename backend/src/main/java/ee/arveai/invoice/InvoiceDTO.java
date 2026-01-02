package ee.arveai.invoice;

import ee.arveai.client.ClientDTO;
import ee.arveai.company.CompanyDTO;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Arve DTO.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceDTO {

    private Long id;
    private String invoiceNumber;
    private Long companyId;
    private Long clientId;

    private CompanyDTO company;
    private ClientDTO client;

    private LocalDate issueDate;
    private LocalDate dueDate;

    private BigDecimal subtotal;
    private BigDecimal vatAmount;
    private BigDecimal total;

    private InvoiceStatus status;
    private String notes;

    private List<InvoiceLineDTO> lines;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
