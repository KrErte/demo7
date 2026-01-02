package ee.arveai.invoice;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Uue arve loomise päring.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateInvoiceRequest {

    @NotNull(message = "Ettevõtte ID on kohustuslik")
    private Long companyId;

    @NotNull(message = "Kliendi ID on kohustuslik")
    private Long clientId;

    private String invoiceNumber;

    @NotNull(message = "Väljastamise kuupäev on kohustuslik")
    private LocalDate issueDate;

    @NotNull(message = "Maksetähtaeg on kohustuslik")
    private LocalDate dueDate;

    private String notes;

    @NotEmpty(message = "Arvel peab olema vähemalt üks rida")
    @Valid
    private List<InvoiceLineDTO> lines;
}
