package ee.arveai.company;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Ettevõtte repositoorium.
 */
@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByRegCode(String regCode);

    boolean existsByRegCode(String regCode);
}
