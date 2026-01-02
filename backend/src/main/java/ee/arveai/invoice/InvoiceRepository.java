package ee.arveai.invoice;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Arve repositoorium.
 */
@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Page<Invoice> findByCompanyId(Long companyId, Pageable pageable);

    Page<Invoice> findByCompanyIdAndStatus(Long companyId, InvoiceStatus status, Pageable pageable);

    Optional<Invoice> findByCompanyIdAndInvoiceNumber(Long companyId, String invoiceNumber);

    @Query("SELECT i FROM Invoice i WHERE i.company.id = :companyId AND i.dueDate < :date AND i.status NOT IN ('PAID', 'CANCELLED')")
    List<Invoice> findOverdueInvoices(@Param("companyId") Long companyId, @Param("date") LocalDate date);

    @Query("SELECT MAX(i.invoiceNumber) FROM Invoice i WHERE i.company.id = :companyId AND i.invoiceNumber LIKE :prefix%")
    Optional<String> findLastInvoiceNumberByPrefix(@Param("companyId") Long companyId, @Param("prefix") String prefix);

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.company.id = :companyId AND i.status = :status")
    long countByCompanyIdAndStatus(@Param("companyId") Long companyId, @Param("status") InvoiceStatus status);

    @Query("SELECT COALESCE(SUM(i.total), 0) FROM Invoice i WHERE i.company.id = :companyId AND i.status = :status")
    java.math.BigDecimal sumTotalByCompanyIdAndStatus(@Param("companyId") Long companyId, @Param("status") InvoiceStatus status);
}
