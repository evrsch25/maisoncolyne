import { useData } from '../../context/DataContext';
import ContactForm from '../../components/ContactForm';
import { Instagram, Facebook } from 'lucide-react';
import usePageTitle from '../../hooks/usePageTitle';

const Contact = () => {
  usePageTitle('Contact');
  const { config } = useData();

  const address =
    config?.contact?.address ||
    "1840 route d'Aquitaine, 24580 Rouffignac-Saint-Cernin-De-Reilhac";
  const phone = config?.contact?.phone || '+33 6 67 91 47 07';
  const email = config?.contact?.email || 'maisoncolyne@gmail.com';

  const faqs = (config?.faq || [])
    .map((faq) => ({
      question: faq.question || '',
      answer: faq.answer || '',
    }))
    .filter((faq) => faq.question && faq.answer);

  return (
    <div className="animate-fade-in bg-ivory">
      <section className="pt-20 md:pt-28 pb-12">
        <div className="container-narrow text-center">
          <h1 className="font-display text-4xl md:text-6xl text-ink mb-4">Écrire</h1>
          <p className="text-muted text-[15px]">Une question. Un projet. Une date.</p>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-custom grid lg:grid-cols-12 gap-16">
          <aside className="lg:col-span-4 space-y-8 text-sm">
            <div>
              <p className="eyebrow mb-2">Adresse</p>
              <p className="text-ink leading-relaxed">{address}</p>
            </div>
            <div>
              <p className="eyebrow mb-2">Téléphone</p>
              <a href={`tel:${phone.replace(/\s/g, '')}`} className="text-ink hover:text-accent">
                {phone}
              </a>
            </div>
            <div>
              <p className="eyebrow mb-2">Email</p>
              <a href={`mailto:${email}`} className="text-ink hover:text-accent break-all">
                {email}
              </a>
            </div>
            <div className="flex gap-4 pt-2">
              {config?.social?.instagram && (
                <a
                  href={config.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-ink"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
              )}
              {config?.social?.facebook && (
                <a
                  href={config.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-ink"
                  aria-label="Facebook"
                >
                  <Facebook size={18} />
                </a>
              )}
            </div>
          </aside>

          <div className="lg:col-span-8">
            <ContactForm />
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="border-t border-ink/10 py-20 md:py-28">
          <div className="container-narrow">
            <h2 className="font-display text-2xl md:text-3xl text-ink mb-12 text-center">FAQ</h2>
            <div className="space-y-10">
              {faqs.map((faq, index) => (
                <div key={index} className="border-t border-ink/10 pt-6">
                  <h3 className="font-display text-xl text-ink mb-2">{faq.question}</h3>
                  <p className="text-muted text-[15px] leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Contact;
