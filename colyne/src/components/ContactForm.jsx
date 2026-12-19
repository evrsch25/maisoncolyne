import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { contactAPI } from '../utils/api';
import { useData } from '../context/DataContext';
import { byEditorialOrder, shortTitle, GIFT_CARD } from '../utils/prestations';

const OTHER = 'Autre';

/**
 * defaultType : type de demande présélectionné (ex. la séance de la page en cours).
 * Sinon, le paramètre ?type= de l'adresse (ex. /contact?type=Carte%20cadeau).
 */
const ContactForm = ({ defaultType = '' }) => {
  const { prestations } = useData();
  const [searchParams] = useSearchParams();
  // Les choix suivent les séances de l'admin : une séance ajoutée apparaît ici aussi.
  const options = [...byEditorialOrder(prestations).map((p) => p.title), GIFT_CARD, OTHER];

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    serviceType: defaultType || searchParams.get('type') || '',
    message: '',
    preferredDate: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await contactAPI.send(formData);
      setIsSubmitted(true);

      setTimeout(() => {
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          serviceType: defaultType,
          message: '',
          preferredDate: '',
        });
        setIsSubmitted(false);
      }, 3000);
    } catch (err) {
      const message = err.response?.data?.message || 'Une erreur est survenue lors de l\'envoi du message.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="status"
        className="py-16"
      >
        <h3 className="title mb-4">Message envoyé</h3>
        <p className="text-lg text-muted">
          Merci pour votre message. Je vous répondrai dans les plus brefs délais.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label htmlFor="firstName" className="block text-sm text-muted">
            Prénom *
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="Votre prénom"
          />
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm text-muted">
            Nom *
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="Votre nom"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label htmlFor="email" className="block text-sm text-muted">
            Email *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="votre.email@exemple.fr"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm text-muted">
            Téléphone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="input-field"
            placeholder="+33 6 12 34 56 78"
          />
        </div>
      </div>

      <div>
        <label htmlFor="serviceType" className="block text-sm text-muted">
          Votre demande *
        </label>
        <select
          id="serviceType"
          name="serviceType"
          value={formData.serviceType}
          onChange={handleChange}
          required
          className="input-field"
        >
          <option value="">Sélectionnez une séance ou une carte cadeau</option>
          {/* Une valeur venue de l'adresse mais absente de la liste reste sélectionnable. */}
          {[...options, ...(formData.serviceType && !options.includes(formData.serviceType) ? [formData.serviceType] : [])].map((value) => (
            <option key={value} value={value}>{shortTitle(value)}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="preferredDate" className="block text-sm text-muted">
          Date souhaitée
        </label>
        <input
          type="date"
          id="preferredDate"
          name="preferredDate"
          value={formData.preferredDate}
          onChange={handleChange}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm text-muted">
          Votre message *
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={6}
          className="textarea-field"
          placeholder="Parlez-moi de votre projet..."
        />
      </div>

      {error && (
        <div role="alert" className="border-t border-accent pt-3 text-accent flex items-center gap-2">
          <AlertTriangle size={16} className="flex-shrink-0 sm:w-[18px] sm:h-[18px]" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          'Envoi en cours…'
        ) : (
          'Envoyer le message'
        )}
      </button>
    </form>
  );
};

export default ContactForm;

