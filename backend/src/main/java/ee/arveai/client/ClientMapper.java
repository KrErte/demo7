package ee.arveai.client;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

/**
 * Kliendi mapper Entity <-> DTO vaheliseks teisenduseks.
 */
@Mapper(componentModel = "spring")
public interface ClientMapper {

    @Mapping(source = "company.id", target = "companyId")
    ClientDTO toDTO(Client client);

    @Mapping(target = "company", ignore = true)
    @Mapping(target = "invoices", ignore = true)
    Client toEntity(ClientDTO dto);

    @Mapping(target = "company", ignore = true)
    @Mapping(target = "invoices", ignore = true)
    void updateEntity(@MappingTarget Client client, ClientDTO dto);
}
