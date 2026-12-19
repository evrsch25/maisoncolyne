import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import useContent from '../../hooks/useContent';
import Photo from '../../components/Photo';

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const imageOf = (post) => post.mainImage || post.featured_image;

/** Une de journal : un article d'ouverture, les autres en colonnes séparées par des filets. */
const Blog = () => {
  const { text } = useContent();
  usePageTitle(text('texts.journalTitle'), { description: text('texts.seoJournal') });
  const { blog, loading } = useData();
  const [lead, ...others] = blog;

  return (
    <div className="animate-fade-in">
      <h1 className="headline text-center gutter pt-10 md:pt-14 pb-6 md:pb-8">{text('texts.journalTitle')}</h1>

      <div className="gutter pb-24 md:pb-36">
        {!lead && !loading && <p className="border-t border-ink py-16 text-center text-muted">{text('texts.journalEmpty')}</p>}

        {lead && (
          <Link to={`/blog/${lead.slug}`} className="group grid md:grid-cols-12 gap-6 md:gap-8 border-t-[3px] border-ink pt-6 md:pt-8 pb-10 md:pb-14">
            <div className="md:col-span-7 md:order-2 bg-linen aspect-[3/2] overflow-hidden">
              <Photo src={imageOf(lead)} sizes="(min-width: 768px) 58vw, 100vw" priority className="w-full h-full object-cover" />
            </div>
            <div className="md:col-span-5">
              <h2 className="text-4xl lg:text-6xl leading-[1.02] tracking-tight group-hover:italic">{lead.title}</h2>
              <p className="mt-5 text-lg leading-relaxed">{lead.excerpt}</p>
              <p className="mt-4 caption text-muted">{formatDate(lead.date || lead.createdAt)}</p>
            </div>
          </Link>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 border-t border-ink pt-6 md:pt-8">
          {others.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group"
            >
              <div className="bg-linen aspect-[4/5] overflow-hidden mb-4">
                <Photo src={imageOf(post)} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="w-full h-full object-cover" />
              </div>
              <h2 className="text-2xl leading-tight group-hover:italic">{post.title}</h2>
              <p className="mt-3 leading-relaxed text-muted line-clamp-4">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Blog;
