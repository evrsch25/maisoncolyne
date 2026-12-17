import { useEffect, useState } from 'react';
import { portfolioAPI } from '../utils/api';

const LEVELS = [/excellence/i, /\b(or|gold)\b/i, /\b(argent|silver)\b/i, /\bbronze\b/i];

const levelRank = (photo) => {
  const index = LEVELS.findIndex((level) => level.test(photo.awardLevel || ''));
  return index === -1 ? LEVELS.length : index;
};

/** Photos primées, de la plus haute distinction à la plus basse. */
export const getAwarded = (photos) =>
  photos.filter((p) => p.titree).sort((a, b) => levelRank(a) - levelRank(b));

const usePortfolio = () => {
  const [state, setState] = useState({ photos: [], loading: true, error: false });

  useEffect(() => {
    let active = true;
    portfolioAPI
      .getAll()
      .then((res) => active && setState({ photos: res.data || [], loading: false, error: false }))
      .catch(() => active && setState({ photos: [], loading: false, error: true }));
    return () => {
      active = false;
    };
  }, []);

  return state;
};

export default usePortfolio;
