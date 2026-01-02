package ee.arveai.client;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Kliendi DTO.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientDTO {

    private Long id;

    @NotNull(message = "Ettevõtte ID on kohustuslik")
    private Long companyId;

    @NotBlank(message = "Kliendi nimi on kohustuslik")
    private String name;

    private String regCode;

    private String vatNumber;

    private String email;

    private String address;

    private String phone;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
