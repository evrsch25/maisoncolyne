import { useParams, Link, Navigate } from 'react-router-dom';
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

const Article = () => {
  const { slug } = useParams();
  const { blog, loading } = useData();
  const article = blog.find((post) => post.slug === slug);
  const { text } = useContent();

  usePageTitle(article ? article.title : text('texts.journalTitle'), {
    description: article?.excerpt,
    image: article?.mainImage || article?.featured_image,
    type: 'article'
  });

  if (!article) {
    return loading ? <div className="min-h-screen" /> : <Navigate to="/blog" replace />;
  }

  const others = blog.filter((post) => post.slug !== slug).slice(0, 3);
  const gallery = article.additionalImages || article.gallery || [];
  const byline = [article.author && `Par ${article.author}`, formatDate(article.date || article.createdAt)]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="animate-fade-in">
      <article>
        <header className="gutter pt-12 md:pt-20 pb-10 md:pb-14 text-center">
          <h1 className="text-[clamp(2.5rem,6vw,5.5rem)] leading-[1] tracking-[-0.025em] max-w-[18ch] mx-auto">{article.title}</h1>
          <p className="mt-8 text-xl leading-relaxed max-w-2xl mx-auto">{article.excerpt}</p>
          <p className="mt-6 caption text-muted">{byline}</p>
        </header>

        <Photo src={article.mainImage || article.featured_image} priority className="w-full max-h-[95vh] object-cover" />

        <div className="px-5 py-14 md:py-20 max-w-[42rem] mx-auto">
          <p className="text-lg leading-[1.75] whitespace-pre-line first-letter:font-display first-letter:text-[5.2rem] first-letter:leading-[0.78] first-letter:float-left first-letter:pr-3 first-letter:pt-2">
            {article.content}
          </p>
        </div>

        {gallery.length > 0 && (
          <div className="p-2 columns-1 sm:columns-2 gap-2">
            {gallery.map((image) => (
              <Photo key={image} src={image} sizes="(min-width: 640px) 50vw, 100vw" className="w-full h-auto mb-2" />
            ))}
          </div>
        )}
      </article>

      {others.length > 0 && (
        <nav className="gutter pb-24 md:pb-32" aria-label="Autres articles">
          {others.map((post) => (
            <Link key={post.slug} to={`/blog/${post.slug}`} className="block border-t border-ink/25 py-6 font-display text-2xl md:text-4xl leading-tight hover:italic">
              {post.title}
            </Link>
          ))}
          <div className="border-t border-ink/25 pt-8">
            <Link to="/blog" className="link">{text('texts.journalAllLink')}</Link>
          </div>
        </nav>
      )}
    </div>
  );
};

export default Article;
