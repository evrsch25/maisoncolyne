import { useParams, Link, Navigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import ContactForm from '../../components/ContactForm';
import usePageTitle from '../../hooks/usePageTitle';
import useContent from '../../hooks/useContent';
import { shortTitle } from '../../utils/prestations';
import Photo from '../../components/Photo';

const PrestationDetail = () => {
  const { slug } = useParams();
  const { prestations, loading } = useData();
  const prestation = prestations.find((p) => p.slug === slug);
  const { text } = useContent();

  usePageTitle(prestation ? prestation.title : text('texts.seancesTitle'), {
    description: prestation?.shortDescription || prestation?.description,
    image: prestation?.mainImage || prestation?.image
  });

  if (!prestation) {
    return loading ? <div className="min-h-screen" /> : <Navigate to="/prestations" replace />;
  }

  const gallery = prestation.inspirationGallery || prestation.gallery || [];
  const prices = Array.isArray(prestation.priceDetails) ? prestation.priceDetails : [];
  const included = prestation.included || [];

  return (
    <div className="animate-fade-in">
      <section className="md:grid md:grid-cols-12 md:min-h-[calc(100vh-5rem)]">
        <div className="md:col-span-6 relative h-[120vw] md:h-auto bg-linen overflow-hidden">
          <div className="absolute inset-0">
            <Photo
              src={prestation.mainImage || prestation.image}
              alt={prestation.title}
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="md:col-span-6 gutter py-12 md:py-16 flex flex-col justify-between gap-12">
          <h1 className="font-display opsz-large text-[clamp(3rem,7vw,7rem)] leading-[0.92] tracking-[-0.035em]">
            {shortTitle(prestation.title)}
          </h1>
          <div>
            <p className="text-lg leading-relaxed whitespace-pre-line max-w-xl">{prestation.description}</p>
            <p className="mt-8 text-muted">
              {[prestation.location, prestation.basePrice].filter(Boolean).join(', ').replace(/, À/, ', à')}
            </p>
            <a href="#reserver" className="btn-primary mt-8">{text('texts.seanceBookButton')}</a>
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="p-2 columns-2 md:columns-3 gap-2" aria-label="Galerie">
          {gallery.map((image) => (
            <Photo
              key={image}
              src={image}
              alt=""
              sizes="(min-width: 768px) 33vw, 50vw"
              className="w-full h-auto mb-2 break-inside-avoid"
            />
          ))}
        </section>
      )}

      {prices.length > 0 && (
        <section className="gutter py-20 md:py-32">
          <h2 className="title mb-10 md:mb-14">{text('texts.seanceCollectionsTitle')}</h2>
          {prices.map((detail, i) => (
            <div key={i} className="border-t border-ink/25 py-8 md:py-10 grid md:grid-cols-12 gap-3 md:gap-8">
              <h3 className="md:col-span-4 text-3xl md:text-4xl leading-tight">
                {detail.sessionType.replace(/^(Collection|Séance)\s+/i, '')}
              </h3>
              <div className="md:col-span-6 leading-relaxed">
                {detail.deliverables && <p className="whitespace-pre-line">{detail.deliverables}</p>}
                {detail.description && <p className="text-muted whitespace-pre-line">{detail.description}</p>}
              </div>
              <p className="md:col-span-2 md:text-right font-display text-3xl md:text-4xl tabular-nums">
                {detail.price}&nbsp;€
              </p>
            </div>
          ))}

          {included.length > 0 && (
            <div className="border-t border-ink/25 pt-8 md:pt-10 grid md:grid-cols-12 gap-3 md:gap-8">
              <h3 className="md:col-span-4 text-3xl md:text-4xl leading-tight">{prestation.includedTitle || 'Toujours compris'}</h3>
              <ul className="md:col-span-8 md:columns-2 gap-8 leading-relaxed">
                {included.map((item) => (
                  <li key={item} className="break-inside-avoid mb-3">{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section id="reserver" className="bg-linen gutter py-20 md:py-32 scroll-mt-20">
        <div className="grid lg:grid-cols-12 gap-10">
          <h2 className="title lg:col-span-5">{text('texts.seanceBookTitle')}</h2>
          <div className="lg:col-span-7">
            <ContactForm key={prestation.slug} defaultType={prestation.title} />
          </div>
        </div>
      </section>

      <div className="gutter py-10 text-center">
        <Link to="/prestations" className="link">{text('texts.seanceAllLink')}</Link>
      </div>
    </div>
  );
};

export default PrestationDetail;
