import type { Metadata } from "next";
import { Globe, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { CtaButton } from "@/components/cta-button";
import {ContactSetupLink} from "@/components/app-setup";
import { PageSection } from "@/components/page-section";

export const metadata: Metadata = {
  title: "Contact"
};

export const revalidate = 60;

export default function ContactPage() {
  const items = [
    { icon: MapPin, label: "Address", value: "2120 Jimmy Durante Blvd Ste. 121, Del Mar, CA 92014" },
    { icon: Phone, label: "Phone", value: "(858) 265-8982", href: "tel:+18582658982" },
    { icon: MessageCircle, label: "Text Us", value: "(858) 265-8982", href: "sms:+18582658982" },
    { icon: Globe, label: "Website", value: "www.delmarjiujitsuclub.com", href: "https://www.delmarjiujitsuclub.com" },
    { icon: Mail, label: "Email", value: "info@delmarjiujitsuclub.com", href: "mailto:info@delmarjiujitsuclub.com" }
  ];

  return (
    <PageSection
      eyebrow="Help"
      title="Contact the Academy"
      description="Questions about the Community App? Contact the academy and we'll help you out."
      tone="warm"
    >
      <ContactSetupLink />
      <div>
        {items.map(({ icon: Icon, label, value, href }) => (
          <article key={label} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 border-t border-academy-line/15 py-5 last:border-b md:grid-cols-[minmax(0,.6fr)_minmax(0,1.4fr)] md:items-center">
            <div className="flex items-center gap-3">
              <Icon className="text-academy-accent" size={24} aria-hidden="true" />
              <h2 className="text-sm font-black uppercase tracking-[.16em] text-academy-muted">{label}</h2>
            </div>
            {href ? (
              <a className="block min-w-0 [overflow-wrap:anywhere] font-display text-xl font-black uppercase leading-7 text-academy-foreground hover:text-academy-accent sm:text-2xl sm:leading-8" href={href}>{value}</a>
            ) : (
              <p className="font-display text-xl font-black uppercase leading-7 text-academy-foreground sm:text-2xl sm:leading-8">{value}</p>
            )}
          </article>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap gap-3">
        <CtaButton href="sms:+18582658982">Text Us</CtaButton>
        <CtaButton href="mailto:info@delmarjiujitsuclub.com" variant="secondary">Email the Academy</CtaButton>
        <CtaButton href="https://maps.google.com/?q=2120%20Jimmy%20Durante%20Blvd%20Ste.%20121%2C%20Del%20Mar%2C%20CA%2092014" variant="secondary">
          <Navigation size={18} aria-hidden="true" />
          Get Directions
        </CtaButton>
      </div>
    </PageSection>
  );
}
