// Text size preference (Normal / Large). Stored on this device only.
// The whole site is sized in rem, so changing the root font size makes everything bigger together.
export const TEXT_SIZES = {
  normal: { label: 'Normal', percent: 100 },
  large: { label: 'Large', percent: 118 },
};

const KEY = 'taskflow_text_size';

export const getTextSize = () => {
  try {
    const v = window.localStorage.getItem(KEY);
    return v && TEXT_SIZES[v] ? v : 'normal';
  } catch {
    return 'normal';
  }
};

export const applyTextSize = (size = getTextSize()) => {
  const key = TEXT_SIZES[size] ? size : 'normal';
  if (typeof document !== 'undefined') {
    document.documentElement.style.fontSize = key === 'normal' ? '' : `${TEXT_SIZES[key].percent}%`;
    document.documentElement.dataset.textSize = key;
  }
  return key;
};

export const setTextSize = (size) => {
  const key = applyTextSize(size);
  try {
    window.localStorage.setItem(KEY, key);
  } catch {
    /* storage blocked: the choice still applies until the page is closed */
  }
  return key;
};
