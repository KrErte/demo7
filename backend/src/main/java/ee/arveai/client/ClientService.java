package ee.arveai.client;

import ee.arveai.company.CompanyService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Kliendi teenus.
 */
@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final ClientMapper clientMapper;
    private final CompanyService companyService;

    /**
     * Leiab kõik ettevõtte kliendid lehekülgedena.
     */
    @Transactional(readOnly = true)
    public Page<ClientDTO> findByCompanyId(Long companyId, Pageable pageable) {
        return clientRepository.findByCompanyId(companyId, pageable)
                .map(clientMapper::toDTO);
    }

    /**
     * Otsib kliente nime järgi.
     */
    @Transactional(readOnly = true)
    public Page<ClientDTO> search(Long companyId, String name, Pageable pageable) {
        return clientRepository.findByCompanyIdAndNameContainingIgnoreCase(companyId, name, pageable)
                .map(clientMapper::toDTO);
    }

    /**
     * Leiab kliendi ID järgi.
     */
    @Transactional(readOnly = true)
    public ClientDTO findById(Long id) {
        return clientRepository.findById(id)
                .map(clientMapper::toDTO)
                .orElseThrow(() -> new EntityNotFoundException("Klienti ID-ga " + id + " ei leitud"));
    }

    /**
     * Leiab kliendi entity ID järgi.
     */
    @Transactional(readOnly = true)
    public Client findEntityById(Long id) {
        return clientRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Klienti ID-ga " + id + " ei leitud"));
    }

    /**
     * Loob uue kliendi.
     */
    @Transactional
    public ClientDTO create(ClientDTO dto) {
        var company = companyService.findEntityById(dto.getCompanyId());

        Client client = clientMapper.toEntity(dto);
        client.setCompany(company);
        client = clientRepository.save(client);

        return clientMapper.toDTO(client);
    }

    /**
     * Uuendab kliendi andmeid.
     */
    @Transactional
    public ClientDTO update(Long id, ClientDTO dto) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Klienti ID-ga " + id + " ei leitud"));

        clientMapper.updateEntity(client, dto);
        client = clientRepository.save(client);

        return clientMapper.toDTO(client);
    }

    /**
     * Kustutab kliendi.
     */
    @Transactional
    public void delete(Long id) {
        if (!clientRepository.existsById(id)) {
            throw new EntityNotFoundException("Klienti ID-ga " + id + " ei leitud");
        }
        clientRepository.deleteById(id);
    }
}
