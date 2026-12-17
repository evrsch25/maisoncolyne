import { motion } from 'framer-motion';

const TestimonialCard = ({ testimonial }) => {
  const name = testimonial.author || testimonial.name || '';

  return (
    <motion.blockquote
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="border-t border-ink/15 pt-8"
    >
      <p className="font-display text-xl md:text-2xl text-ink italic leading-relaxed mb-6">
        &ldquo;{testimonial.text}&rdquo;
      </p>
      <footer>
        <cite className="not-italic text-xs uppercase tracking-editorial text-muted">
          {name}
          {testimonial.service ? ` — ${testimonial.service}` : ''}
        </cite>
      </footer>
    </motion.blockquote>
  );
};

export default TestimonialCard;
