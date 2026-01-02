package ee.arveai.company;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Ettevõtte DTO.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyDTO {

    private Long id;

    @NotBlank(message = "Ettevõtte nimi on kohustuslik")
    private String name;

    @NotBlank(message = "Registrikood on kohustuslik")
    @Size(max = 20, message = "Registrikood võib olla kuni 20 tähemärki")
    private String regCode;

    @Size(max = 20, message = "KMKR number võib olla kuni 20 tähemärki")
    private String vatNumber;

    private String address;

    @Size(max = 34, message = "Pangakonto number võib olla kuni 34 tähemärki")
    private String bankAccount;

    private String bankName;

    private String email;

    private String phone;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
