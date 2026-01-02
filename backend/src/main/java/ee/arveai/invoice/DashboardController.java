package ee.arveai.invoice;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Dashboard REST kontroller.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final InvoiceService invoiceService;
    private final InvoiceRepository invoiceRepository;

    @GetMapping("/summary")
    public DashboardSummary getSummary(@RequestParam Long companyId) {
        long draftCount = invoiceRepository.countByCompanyIdAndStatus(companyId, InvoiceStatus.DRAFT);
        long sentCount = invoiceRepository.countByCompanyIdAndStatus(companyId, InvoiceStatus.SENT);
        long paidCount = invoiceRepository.countByCompanyIdAndStatus(companyId, InvoiceStatus.PAID);
        long overdueCount = invoiceRepository.countByCompanyIdAndStatus(companyId, InvoiceStatus.OVERDUE);

        BigDecimal pendingTotal = invoiceRepository.sumTotalByCompanyIdAndStatus(companyId, InvoiceStatus.SENT);
        BigDecimal paidTotal = invoiceRepository.sumTotalByCompanyIdAndStatus(companyId, InvoiceStatus.PAID);
        BigDecimal overdueTotal = invoiceRepository.sumTotalByCompanyIdAndStatus(companyId, InvoiceStatus.OVERDUE);

        return new DashboardSummary(
                draftCount, sentCount, paidCount, overdueCount,
                pendingTotal, paidTotal, overdueTotal
        );
    }

    @GetMapping("/overdue")
    public List<InvoiceDTO> getOverdueInvoices(@RequestParam Long companyId) {
        return invoiceService.findOverdueInvoices(companyId);
    }

    public record DashboardSummary(
            long draftCount,
            long sentCount,
            long paidCount,
            long overdueCount,
            BigDecimal pendingTotal,
            BigDecimal paidTotal,
            BigDecimal overdueTotal
    ) {}
}
