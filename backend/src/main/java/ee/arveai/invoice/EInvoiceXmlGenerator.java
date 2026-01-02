package ee.arveai.invoice;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * E-arve XML generaator.
 * Genereerib Estonian e-invoice standard 1.2 formaadis XML väljundi.
 */
@Component
public class EInvoiceXmlGenerator {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE;

    /**
     * Genereerib arve XML väljundi.
     */
    public String generate(Invoice invoice) {
        StringBuilder xml = new StringBuilder();

        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<E_Invoice xmlns=\"http://www.pangaliit.ee/arvete/1.2\">\n");

        // Header
        xml.append("  <Header>\n");
        xml.append("    <Date>").append(LocalDate.now().format(DATE_FORMAT)).append("</Date>\n");
        xml.append("    <FileId>arveai-").append(invoice.getInvoiceNumber()).append("</FileId>\n");
        xml.append("  </Header>\n");

        // Invoice
        xml.append("  <Invoice invoiceId=\"").append(invoice.getInvoiceNumber()).append("\">\n");

        // Invoice Parties
        xml.append("    <InvoiceParties>\n");

        // Seller Party
        xml.append("      <SellerParty>\n");
        xml.append("        <Name>").append(escapeXml(invoice.getCompany().getName())).append("</Name>\n");
        xml.append("        <RegNumber>").append(invoice.getCompany().getRegCode()).append("</RegNumber>\n");
        if (invoice.getCompany().getVatNumber() != null) {
            xml.append("        <VATRegNumber>").append(invoice.getCompany().getVatNumber()).append("</VATRegNumber>\n");
        }
        if (invoice.getCompany().getAddress() != null) {
            xml.append("        <ContactData>\n");
            xml.append("          <LegalAddress>").append(escapeXml(invoice.getCompany().getAddress())).append("</LegalAddress>\n");
            if (invoice.getCompany().getEmail() != null) {
                xml.append("          <E-mailAddress>").append(invoice.getCompany().getEmail()).append("</E-mailAddress>\n");
            }
            xml.append("        </ContactData>\n");
        }
        if (invoice.getCompany().getBankAccount() != null) {
            xml.append("        <AccountInfo>\n");
            xml.append("          <AccountNumber>").append(invoice.getCompany().getBankAccount()).append("</AccountNumber>\n");
            if (invoice.getCompany().getBankName() != null) {
                xml.append("          <BankName>").append(escapeXml(invoice.getCompany().getBankName())).append("</BankName>\n");
            }
            xml.append("        </AccountInfo>\n");
        }
        xml.append("      </SellerParty>\n");

        // Buyer Party
        xml.append("      <BuyerParty>\n");
        xml.append("        <Name>").append(escapeXml(invoice.getClient().getName())).append("</Name>\n");
        if (invoice.getClient().getRegCode() != null) {
            xml.append("        <RegNumber>").append(invoice.getClient().getRegCode()).append("</RegNumber>\n");
        }
        if (invoice.getClient().getVatNumber() != null) {
            xml.append("        <VATRegNumber>").append(invoice.getClient().getVatNumber()).append("</VATRegNumber>\n");
        }
        if (invoice.getClient().getAddress() != null) {
            xml.append("        <ContactData>\n");
            xml.append("          <LegalAddress>").append(escapeXml(invoice.getClient().getAddress())).append("</LegalAddress>\n");
            if (invoice.getClient().getEmail() != null) {
                xml.append("          <E-mailAddress>").append(invoice.getClient().getEmail()).append("</E-mailAddress>\n");
            }
            xml.append("        </ContactData>\n");
        }
        xml.append("      </BuyerParty>\n");

        xml.append("    </InvoiceParties>\n");

        // Invoice Information
        xml.append("    <InvoiceInformation>\n");
        xml.append("      <Type type=\"DEB\"/>\n");
        xml.append("      <DocumentName>ARVE</DocumentName>\n");
        xml.append("      <InvoiceNumber>").append(invoice.getInvoiceNumber()).append("</InvoiceNumber>\n");
        xml.append("      <InvoiceDate>").append(invoice.getIssueDate().format(DATE_FORMAT)).append("</InvoiceDate>\n");
        xml.append("      <DueDate>").append(invoice.getDueDate().format(DATE_FORMAT)).append("</DueDate>\n");
        xml.append("    </InvoiceInformation>\n");

        // Invoice Sum Group
        xml.append("    <InvoiceSumGroup>\n");
        xml.append("      <InvoiceSum>").append(invoice.getSubtotal()).append("</InvoiceSum>\n");
        xml.append("      <TotalVATSum>").append(invoice.getVatAmount()).append("</TotalVATSum>\n");
        xml.append("      <TotalSum>").append(invoice.getTotal()).append("</TotalSum>\n");
        xml.append("      <Currency>EUR</Currency>\n");
        xml.append("    </InvoiceSumGroup>\n");

        // Invoice Items
        for (InvoiceLine line : invoice.getLines()) {
            xml.append("    <InvoiceItem>\n");
            xml.append("      <InvoiceItemGroup>\n");
            xml.append("        <ItemEntry>\n");
            xml.append("          <RowNo>").append(line.getLineNumber()).append("</RowNo>\n");
            xml.append("          <Description>").append(escapeXml(line.getDescription())).append("</Description>\n");
            xml.append("          <ItemAmount>").append(line.getQuantity()).append("</ItemAmount>\n");
            xml.append("          <ItemUnit>").append(line.getUnit()).append("</ItemUnit>\n");
            xml.append("          <ItemPrice>").append(line.getUnitPrice()).append("</ItemPrice>\n");
            xml.append("          <ItemSum>").append(line.getTotal()).append("</ItemSum>\n");
            xml.append("          <VATRate>").append(line.getVatRate()).append("</VATRate>\n");
            xml.append("        </ItemEntry>\n");
            xml.append("      </InvoiceItemGroup>\n");
            xml.append("    </InvoiceItem>\n");
        }

        xml.append("  </Invoice>\n");
        xml.append("</E_Invoice>");

        return xml.toString();
    }

    private String escapeXml(String text) {
        if (text == null) return "";
        return text
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
