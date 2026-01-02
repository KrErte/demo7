# CLAUDE.md - ArveAI Projekt

## Projekti kirjeldus
ArveAI on Eesti e-arvete ja raamatupidamise automatiseerimise platvorm väikeettevõtetele.

## Tehnoloogiad
- **Backend:** Spring Boot 3.2+, Java 21, PostgreSQL
- **Frontend:** Angular 18+, TailwindCSS, PrimeNG
- **Infrastruktuur:** Docker, Docker Compose

## Projekti struktuur
```
arveai/
├── backend/
│   └── src/main/java/ee/arveai/
│       ├── invoice/          # E-arvete moodul
│       ├── company/          # Ettevõtete haldus
│       ├── integration/      # Välised liidestused (pangad, MTA)
│       └── ai/               # AI teenused
├── frontend/
│   └── src/app/
│       ├── features/
│       │   ├── invoices/     # Arvete vaated
│       │   ├── dashboard/    # Ülevaade
│       │   └── settings/     # Seaded
│       └── shared/           # Jagatud komponendid
└── docker-compose.yml
```

## Koodistiil ja konventsioonid

### Java/Spring Boot
- Kasuta constructor injection (mitte @Autowired)
- Kõik äriloogika Service klassides
- DTO-d API vastuste jaoks, Entity-d DB jaoks
- Validation annotations DTO-del (@NotNull, @Size jne)
- Eestikeelsed Javadoc kommentaarid äriloogikale

```java
// Näide service klassist
@Service
@RequiredArgsConstructor
public class InvoiceService {
    private final InvoiceRepository invoiceRepository;
    private final CompanyService companyService;

    /**
     * Loob uue e-arve ja genereerib XML väljundi
     */
    public InvoiceDTO createInvoice(CreateInvoiceRequest request) {
        // implementatsioon
    }
}
```

### Angular
- Standalone components (mitte NgModules)
- Signals state halduseks
- Reactive forms
- Lazy loading feature moodulitele

```typescript
// Näide komponendist
@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `...`
})
export class InvoiceFormComponent {
  private invoiceService = inject(InvoiceService);

  invoices = signal<Invoice[]>([]);
  isLoading = signal(false);
}
```

## Andmebaasi skeem (peamised tabelid)

```sql
-- Ettevõtted
companies (id, name, reg_code, vat_number, address, bank_account, created_at)

-- Arved
invoices (id, invoice_number, company_id, client_id, issue_date, due_date,
          subtotal, vat_amount, total, status, xml_content, created_at)

-- Arve read
invoice_lines (id, invoice_id, description, quantity, unit_price, vat_rate, total)

-- Kliendid
clients (id, company_id, name, reg_code, email, address)
```

## API Endpointid

```
POST   /api/invoices              - Loo uus arve
GET    /api/invoices              - Kõik arved (pagination)
GET    /api/invoices/{id}         - Üks arve
GET    /api/invoices/{id}/xml     - E-arve XML
PUT    /api/invoices/{id}/status  - Muuda staatust
DELETE /api/invoices/{id}         - Kustuta

GET    /api/clients               - Kliendid
POST   /api/clients               - Lisa klient

GET    /api/dashboard/summary     - Kuu kokkuvõte
GET    /api/dashboard/overdue     - Üleaegsed arved
```

## E-arve XML formaat (Eesti standard)

Kasuta Estonian e-invoice standard 1.2 formaati:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<E_Invoice>
  <Header>
    <Date>2025-01-02</Date>
    <FileId>arveai-2025-001</FileId>
  </Header>
  <Invoice invoiceId="2025-001">
    <InvoiceParties>
      <SellerParty>...</SellerParty>
      <BuyerParty>...</BuyerParty>
    </InvoiceParties>
    <InvoiceInformation>...</InvoiceInformation>
    <InvoiceSumGroup>...</InvoiceSumGroup>
    <InvoiceItem>...</InvoiceItem>
  </Invoice>
</E_Invoice>
```

## Käivitamine

```bash
# Backend
cd backend
./mvnw spring-boot:run

# Frontend
cd frontend
npm install
ng serve

# Docker (kõik koos)
docker-compose up -d
```

## Keskkonnamuutujad

```env
# Backend
DB_HOST=localhost
DB_PORT=5432
DB_NAME=arveai
DB_USER=arveai
DB_PASSWORD=secret

OPENAI_API_KEY=sk-xxx  # AI funktsioonide jaoks

# Frontend
API_URL=http://localhost:8080/api
```

## Ülesannete prioriteedid

1. **MVP (1. faas)**
   - [ ] Ettevõtte seadistamine
   - [ ] Klientide haldus
   - [ ] Arve loomine (vorm)
   - [ ] E-arve XML genereerimine
   - [ ] Arvete nimekiri + otsing

2. **2. faas**
   - [ ] PDF arve genereerimine
   - [ ] E-maili saatmine
   - [ ] Maksestaatuse jälgimine
   - [ ] Dashboard statistika

3. **3. faas**
   - [ ] AI: arve andmete ekstraheerimine pildist
   - [ ] AI: kulude automaatne kategoriseerimine
   - [ ] Pangaliidestus (LHV, SEB)

## Testimine

```bash
# Backend testid
./mvnw test

# Frontend testid
ng test
```

## Git workflow
- `main` - produktsioon
- `develop` - arendus
- Feature branchid: `feature/invoice-xml-generation`
- Commit message eesti keeles: "Lisa arve XML genereerimine"
