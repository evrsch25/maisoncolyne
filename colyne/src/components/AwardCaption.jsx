import useContent from '../hooks/useContent';

const AwardCaption = ({ photo, className = '' }) => {
  const { text } = useContent();
  return (
    <span className={`block ${className}`}>
      <span className="block font-display text-xl md:text-2xl leading-tight">
        {photo.awardLevel || text('texts.awardDefault')}
      </span>
      {(photo.awardName || photo.awardDate) && (
        <span className="caption block mt-1 opacity-70">
          {[photo.awardName, photo.awardDate].filter(Boolean).join(', ')}
        </span>
      )}
    </span>
  );
};

export default AwardCaption;
