import { motion } from 'framer-motion';

const iconVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { type: "spring", duration: 1.5, bounce: 0 },
      opacity: { duration: 0.5 }
    }
  }
};

export const AnimatedIcon = () => (
  <motion.svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6 text-emerald-400"
    initial="hidden"
    animate="visible"
  >
    <motion.line x1="18" y1="20" x2="18" y2="10" variants={iconVariants} />
    <motion.line x1="12" y1="20" x2="12" y2="4" variants={iconVariants} />
    <motion.line x1="6" y1="20" x2="6" y2="14" variants={iconVariants} />
  </motion.svg>
);
