package ee.arveai.invoice;

import ee.arveai.client.ClientService;
import ee.arveai.company.CompanyService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Year;
import java.util.List;

/**
 * Arve teenus.
 */
@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceMapper invoiceMapper;
    private final CompanyService companyService;
    private final ClientService clientService;
    private final EInvoiceXmlGenerator xmlGenerator;

    /**
     * Leiab kõik ettevõtte arved lehekülgedena.
     */
    @Transactional(readOnly = true)
    public Page<InvoiceDTO> findByCompanyId(Long companyId, Pageable pageable) {
        return invoiceRepository.findByCompanyId(companyId, pageable)
                .map(invoiceMapper::toDTO);
    }

    /**
     * Filtreerib arveid staatuse järgi.
     */
    @Transactional(readOnly = true)
    public Page<InvoiceDTO> findByCompanyIdAndStatus(Long companyId, InvoiceStatus status, Pageable pageable) {
        return invoiceRepository.findByCompanyIdAndStatus(companyId, status, pageable)
                .map(invoiceMapper::toDTO);
    }

    /**
     * Leiab arve ID järgi.
     */
    @Transactional(readOnly = true)
    public InvoiceDTO findById(Long id) {
        return invoiceRepository.findById(id)
                .map(invoiceMapper::toDTO)
                .orElseThrow(() -> new EntityNotFoundException("Arvet ID-ga " + id + " ei leitud"));
    }

    /**
     * Leiab üleaegsed arved.
     */
    @Transactional(readOnly = true)
    public List<InvoiceDTO> findOverdueInvoices(Long companyId) {
        return invoiceMapper.toDTOList(
                invoiceRepository.findOverdueInvoices(companyId, LocalDate.now())
        );
    }

    /**
     * Loob uue arve ja genereerib XML väljundi.
     */
    @Transactional
    public InvoiceDTO create(CreateInvoiceRequest request) {
        var company = companyService.findEntityById(request.getCompanyId());
        var client = clientService.findEntityById(request.getClientId());

        String invoiceNumber = request.getInvoiceNumber();
        if (invoiceNumber == null || invoiceNumber.isBlank()) {
            invoiceNumber = generateInvoiceNumber(request.getCompanyId());
        }

        Invoice invoice = Invoice.builder()
                .invoiceNumber(invoiceNumber)
                .company(company)
                .client(client)
                .issueDate(request.getIssueDate())
                .dueDate(request.getDueDate())
                .notes(request.getNotes())
                .status(InvoiceStatus.DRAFT)
                .build();

        int lineNumber = 1;
        for (InvoiceLineDTO lineDto : request.getLines()) {
            InvoiceLine line = invoiceMapper.toLineEntity(lineDto);
            line.setLineNumber(lineNumber++);
            invoice.addLine(line);
        }

        invoice.recalculateTotals();
        invoice.setXmlContent(xmlGenerator.generate(invoice));

        invoice = invoiceRepository.save(invoice);
        return invoiceMapper.toDTO(invoice);
    }

    /**
     * Uuendab arve staatust.
     */
    @Transactional
    public InvoiceDTO updateStatus(Long id, InvoiceStatus newStatus) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Arvet ID-ga " + id + " ei leitud"));

        invoice.setStatus(newStatus);
        invoice = invoiceRepository.save(invoice);
        return invoiceMapper.toDTO(invoice);
    }

    /**
     * Kustutab arve (ainult mustandid).
     */
    @Transactional
    public void delete(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Arvet ID-ga " + id + " ei leitud"));

        if (invoice.getStatus() != InvoiceStatus.DRAFT) {
            throw new IllegalStateException("Kustutada saab ainult mustand-staatuses arveid");
        }

        invoiceRepository.delete(invoice);
    }

    /**
     * Tagastab arve XML sisu.
     */
    @Transactional(readOnly = true)
    public String getXmlContent(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Arvet ID-ga " + id + " ei leitud"));

        if (invoice.getXmlContent() == null) {
            throw new IllegalStateException("Arvel puudub XML sisu");
        }

        return invoice.getXmlContent();
    }

    /**
     * Genereerib uue arvenumbri.
     */
    private String generateInvoiceNumber(Long companyId) {
        String prefix = Year.now().toString() + "-";
        return invoiceRepository.findLastInvoiceNumberByPrefix(companyId, prefix)
                .map(lastNumber -> {
                    String numPart = lastNumber.substring(prefix.length());
                    int nextNum = Integer.parseInt(numPart) + 1;
                    return prefix + String.format("%03d", nextNum);
                })
                .orElse(prefix + "001");
    }
}
