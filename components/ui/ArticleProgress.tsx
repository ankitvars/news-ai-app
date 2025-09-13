'use client';

import { motion } from 'framer-motion';

interface ArticleProgressProps {
  progress: number;
}

export default function ArticleProgress({ progress }: ArticleProgressProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200">
      <motion.div
        className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.1 }}
      />
    </div>
  );
}