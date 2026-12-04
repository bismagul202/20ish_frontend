import { HelpPage } from "@/components/storefront/HelpPage";
import { Icon } from "@/components/storefront/Icon";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { Suspense } from "react";
import { getStorefront, managedMetadata } from "@/features/storefront/cms";
import type { Metadata } from "next";

export function generateMetadata(): Promise<Metadata> {
  return managedMetadata("faq", {
    title: "FAQs",
    description: "Answers to common questions about 20ISH.",
  });
}

async function Questions() {
  const { faqs = [], copy } = await getStorefront();
  const groups = new Map<string, typeof faqs>();
  for (const question of faqs) {
    const group = groups.get(question.category);
    if (group) group.push(question);
    else groups.set(question.category, [question]);
  }

  if (!groups.size) {
    return <p>{copy["faq.empty"] ?? "No questions have been published yet."}</p>;
  }

  return Array.from(groups, ([category, questions]) => (
    <section className="help-faq-group" key={category}>
      <h2>{category}</h2>
      {questions.map(({ id, question, answer }) => (
        <details className="help-faq-item" key={id}>
          <summary>{question}<Icon name="chevron-down" size={18} /></summary>
          <p className="cms-page-copy">{answer}</p>
        </details>
      ))}
    </section>
  ));
}

export default function FaqPage() {
  return (
    <HelpPage
      slug="faq"
      icon="mail"
      title={<StorefrontText id="faq.good-question" fallback="FAQs" />}
      eyebrow={<StorefrontText id="faq.the-useful-bits" fallback="20ISH Customer Care" />}
      intro={<StorefrontText id="faq.here-are-a-few-things-you-might" fallback="Find answers about shopping, personalisation, delivery and returns." />}
      linksTitle={<StorefrontText id="faq.still-curious" fallback="Still need help?" />}
      links={[
        { linkId: "faq-contact", href: "/contact", label: <StorefrontText id="faq.drop-us-a-note" fallback="Contact us" /> },
        { linkId: "faq-shipping", href: "/shipping", label: <StorefrontText id="footer.link-shipping" fallback="Delivery information" /> },
        { linkId: "faq-returns", href: "/returns", label: <StorefrontText id="footer.link-returns" fallback="Returns and refunds" /> },
      ]}
    >
      <Suspense><Questions /></Suspense>
    </HelpPage>
  );
}
