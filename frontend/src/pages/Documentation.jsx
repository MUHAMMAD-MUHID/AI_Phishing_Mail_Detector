import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { motion } from 'framer-motion';
import '../styles/hologram.css';

const DocumentationPage = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: "easeOut" }
  };

  const staggerContainer = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const sections = [
    {
      title: "Getting Started",
      description: "Learn how to set up and configure the system for the first time. Follow our step-by-step guide to get started quickly.",
      icon: (
        <svg width="40" height="40" fill="currentColor" viewBox="0 0 16 16">
          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
          <path d="M8.93 6.588l-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
        </svg>
      )
    },
    {
      title: "FAQs",
      description: "Find answers to the most frequently asked questions about setup, usage, and troubleshooting.",
      icon: (
        <svg width="40" height="40" fill="currentColor" viewBox="0 0 16 16">
          <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
        </svg>
      )
    },
    {
      title: "Resources",
      description: "Access detailed guides, API documentation, and best practices for advanced configurations.",
      icon: (
        <svg width="40" height="40" fill="currentColor" viewBox="0 0 16 16">
          <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
          <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319z"/>
        </svg>
      )
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0A0F1F 0%, #141A34 50%, #1B2448 100%)',
      paddingTop: '100px',
      paddingBottom: '60px'
    }}>
      <Container>
        <motion.div
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          <Row className="mb-5">
            <Col lg={12} className="text-center">
              <motion.div variants={fadeInUp}>
                <h1 className="display-3 fw-bold mb-4 holo-glow">
                  Documentation
                </h1>
                <p className="lead fs-4 mb-5" style={{ color: '#B8C5D6', maxWidth: '800px', margin: '0 auto' }}>
                  Find setup guides, configuration details, and best practices to make the most of our system.
                </p>
              </motion.div>
            </Col>
          </Row>

          <Row>
            {sections.map((section, index) => (
              <Col lg={4} key={index} className="mb-4">
                <motion.div
                  variants={fadeInUp}
                  whileHover={{ y: -10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card className="holo-card border-0 h-100"
                        style={{ background: 'rgba(15, 21, 48, 0.7)', backdropFilter: 'blur(15px)' }}>
                    <Card.Body className="p-4 text-center">
                      <div className="mb-3" style={{ color: '#7CC9FF' }}>
                        {section.icon}
                      </div>
                      <h4 className="fw-bold mb-3" style={{ color: '#E8F4FD' }}>
                        {section.title}
                      </h4>
                      <p className="mb-0" style={{ color: '#B8C5D6' }}>
                        {section.description}
                      </p>
                    </Card.Body>
                  </Card>
                </motion.div>
              </Col>
            ))}
          </Row>
        </motion.div>
      </Container>
    </div>
  );
};

export default DocumentationPage;
