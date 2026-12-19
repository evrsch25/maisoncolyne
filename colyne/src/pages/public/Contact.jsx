import { useData } from '../../context/DataContext';
import ContactForm from '../../components/ContactForm';
import usePageTitle from '../../hooks/usePageTitle';
import useContent from '../../hooks/useContent';

const Contact = () => {
  const { text } = useContent();
  usePageTitle(text('texts.contactTitle'), { description: text('texts.seoContact') });
  const { config } = useData();

  const address = text('contact.address');
  const phone = text('contact.phone');
  const email = text('contact.email');
  const faqs = (config?.faq || []).filter((faq) => faq.question && faq.answer);

  return (
    <div className="animate-fade-in">
      <h1 className="headline gutter pt-12 md:pt-20 pb-12 md:pb-20">{text('texts.contactTitle')}</h1>

      <section className="gutter pb-24 md:pb-36 grid lg:grid-cols-12 gap-14">
        <address className="lg:col-span-5 not-italic font-display text-2xl md:text-3xl leading-snug space-y-6">
          <p>
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="block hover:italic">{phone}</a>
            <a href={`mailto:${email}`} className="block hover:italic break-all">{email}</a>
          </p>
          <p className="max-w-[16ch] md:max-w-sm">{address}</p>
        </address>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="bg-linen gutter py-20 md:py-32">
          <h2 className="title mb-10 md:mb-14">{text('texts.faqTitle')}</h2>
          {faqs.map((faq) => (
            <div key={faq.question} className="border-t border-ink/25 py-7 grid md:grid-cols-12 gap-3 md:gap-8">
              <h3 className="md:col-span-5 text-2xl leading-tight">{faq.question}</h3>
              <p className="md:col-span-7 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export default Contact;
