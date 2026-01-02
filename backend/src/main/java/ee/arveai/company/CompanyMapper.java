package ee.arveai.company;

import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

/**
 * Ettevõtte mapper Entity <-> DTO vaheliseks teisenduseks.
 */
@Mapper(componentModel = "spring")
public interface CompanyMapper {

    CompanyDTO toDTO(Company company);

    Company toEntity(CompanyDTO dto);

    void updateEntity(@MappingTarget Company company, CompanyDTO dto);
}
