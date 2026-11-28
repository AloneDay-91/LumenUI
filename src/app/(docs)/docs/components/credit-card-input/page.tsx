import { CreditCardInputDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function CreditCardInputPage() {
  return (
    <ComponentDocs
      name="Credit Card Input"
      description="Payment card fields with automatic number grouping, Visa/Mastercard/Amex/Discover brand detection, MM/YY expiry formatting, CVC length handling, and Luhn validation."
      preview={<CreditCardInputDemo />}
      usage={`import { CreditCardInput, detectCardBrand } from "@/components/ui/CreditCardInput"

<CreditCardInput onValueChange={(card) => console.log(card.brand, card.valid)} />`}
      extraHeadings={[
        { id: "brand-detection", text: "Brand detection", level: 2 },
        { id: "validation", text: "Luhn validation", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="brand-detection">Brand detection</h2>
            <p>
              <code>detectCardBrand</code> identifies Visa, Mastercard, American Express, and Discover from the leading digits and adjusts grouping (4-6-5 for Amex, 4-4-4-4 otherwise) and CVC length (4 vs 3 digits).
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="validation">Luhn validation</h2>
            <p>
              Once a full card number is entered, a Luhn checksum check updates the inline status badge and exposes the combined validity on <code>onValueChange</code>.
            </p>
          </section>
        </>
      }
    />
  )
}
