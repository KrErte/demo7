package ee.arveai.client;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Kliendi repositoorium.
 */
@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {

    List<Client> findByCompanyId(Long companyId);

    Page<Client> findByCompanyId(Long companyId, Pageable pageable);

    Page<Client> findByCompanyIdAndNameContainingIgnoreCase(Long companyId, String name, Pageable pageable);
}
