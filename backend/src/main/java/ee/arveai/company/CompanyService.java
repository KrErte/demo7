package ee.arveai.company;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Ettevõtte teenus.
 */
@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyMapper companyMapper;

    /**
     * Tagastab kõik ettevõtted.
     */
    @Transactional(readOnly = true)
    public List<CompanyDTO> findAll() {
        return companyRepository.findAll().stream()
                .map(companyMapper::toDTO)
                .toList();
    }

    /**
     * Leiab ettevõtte ID järgi.
     */
    @Transactional(readOnly = true)
    public CompanyDTO findById(Long id) {
        return companyRepository.findById(id)
                .map(companyMapper::toDTO)
                .orElseThrow(() -> new EntityNotFoundException("Ettevõtet ID-ga " + id + " ei leitud"));
    }

    /**
     * Leiab ettevõtte entity ID järgi.
     */
    @Transactional(readOnly = true)
    public Company findEntityById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Ettevõtet ID-ga " + id + " ei leitud"));
    }

    /**
     * Loob uue ettevõtte.
     */
    @Transactional
    public CompanyDTO create(CompanyDTO dto) {
        if (companyRepository.existsByRegCode(dto.getRegCode())) {
            throw new IllegalArgumentException("Ettevõte registrikoodiga " + dto.getRegCode() + " on juba olemas");
        }

        Company company = companyMapper.toEntity(dto);
        company = companyRepository.save(company);
        return companyMapper.toDTO(company);
    }

    /**
     * Uuendab ettevõtte andmeid.
     */
    @Transactional
    public CompanyDTO update(Long id, CompanyDTO dto) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Ettevõtet ID-ga " + id + " ei leitud"));

        companyMapper.updateEntity(company, dto);
        company = companyRepository.save(company);
        return companyMapper.toDTO(company);
    }

    /**
     * Kustutab ettevõtte.
     */
    @Transactional
    public void delete(Long id) {
        if (!companyRepository.existsById(id)) {
            throw new EntityNotFoundException("Ettevõtet ID-ga " + id + " ei leitud");
        }
        companyRepository.deleteById(id);
    }
}
