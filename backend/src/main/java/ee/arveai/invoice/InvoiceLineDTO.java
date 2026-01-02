package ee.arveai.invoice;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.math.BigDecimal;

/**
 * Arve rea DTO.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceLineDTO {

    private Long id;
    private Integer lineNumber;

    @NotBlank(message = "Kirjeldus on kohustuslik")
    private String description;

    @NotNull(message = "Kogus on kohustuslik")
    @Positive(message = "Kogus peab olema positiivne")
    private BigDecimal quantity;

    private String unit;

    @NotNull(message = "Ühiku hind on kohustuslik")
    @Positive(message = "Ühiku hind peab olema positiivne")
    private BigDecimal unitPrice;

    @NotNull(message = "Käibemaksu määr on kohustuslik")
    private BigDecimal vatRate;

    private BigDecimal total;
}
