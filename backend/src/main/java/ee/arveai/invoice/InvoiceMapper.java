package ee.arveai.invoice;

import ee.arveai.client.ClientMapper;
import ee.arveai.company.CompanyMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

/**
 * Arve mapper Entity <-> DTO vaheliseks teisenduseks.
 */
@Mapper(componentModel = "spring", uses = {CompanyMapper.class, ClientMapper.class})
public interface InvoiceMapper {

    @Mapping(source = "company.id", target = "companyId")
    @Mapping(source = "client.id", target = "clientId")
    InvoiceDTO toDTO(Invoice invoice);

    List<InvoiceDTO> toDTOList(List<Invoice> invoices);

    InvoiceLineDTO toLineDTO(InvoiceLine line);

    @Mapping(target = "invoice", ignore = true)
    InvoiceLine toLineEntity(InvoiceLineDTO dto);
}
