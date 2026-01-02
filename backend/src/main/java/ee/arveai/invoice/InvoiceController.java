package ee.arveai.invoice;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Arve REST kontroller.
 */
@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public Page<InvoiceDTO> findByCompanyId(
            @RequestParam Long companyId,
            @RequestParam(required = false) InvoiceStatus status,
            Pageable pageable) {

        if (status != null) {
            return invoiceService.findByCompanyIdAndStatus(companyId, status, pageable);
        }
        return invoiceService.findByCompanyId(companyId, pageable);
    }

    @GetMapping("/{id}")
    public InvoiceDTO findById(@PathVariable Long id) {
        return invoiceService.findById(id);
    }

    @GetMapping("/{id}/xml")
    public ResponseEntity<String> getXml(@PathVariable Long id) {
        String xml = invoiceService.getXmlContent(id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_XML)
                .body(xml);
    }

    @GetMapping("/overdue")
    public List<InvoiceDTO> findOverdueInvoices(@RequestParam Long companyId) {
        return invoiceService.findOverdueInvoices(companyId);
    }

    @PostMapping
    public ResponseEntity<InvoiceDTO> create(@Valid @RequestBody CreateInvoiceRequest request) {
        InvoiceDTO created = invoiceService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/status")
    public InvoiceDTO updateStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        return invoiceService.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        invoiceService.delete(id);
        return ResponseEntity.noContent().build();
    }

    public record UpdateStatusRequest(InvoiceStatus status) {}
}
