import React, { useEffect } from 'react';

export const SEO = ({
  title = 'TaskFlow — Collaborative Project Management',
  description = 'Streamline deliverables with task boards, 24-hour gamified deadlines, and time tracking.',
  keywords = 'taskflow, project management, task board, mern, time tracker',
}) => {
  const formattedTitle = title ? (title.includes('TaskFlow') ? title : `${title} | TaskFlow`) : 'TaskFlow';

  // Set title synchronously if in browser
  if (typeof document !== 'undefined') {
    document.title = formattedTitle;
  }

  useEffect(() => {
    document.title = formattedTitle;

    // Dynamic meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Dynamic meta keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', keywords);
  }, [formattedTitle, description, keywords]);

  return null;
};

export default SEO;
