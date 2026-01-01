import React from "react";
import { Container } from "react-bootstrap";
import { motion } from "framer-motion";

const DefaultPage = ({ title, description, children }) => {
  return (
    <div className="default-page-wrapper">
      <Container className="pt-5 pb-5">
        <motion.h1 
          className="page-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {title}
        </motion.h1>

        <motion.p 
          className="page-description mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          {description}
        </motion.p>

        <motion.div 
          className="page-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {children}
        </motion.div>
      </Container>
    </div>
  );
};

export default DefaultPage;
