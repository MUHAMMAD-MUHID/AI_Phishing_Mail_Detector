import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { motion } from "framer-motion";

const CommunityPage = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: "easeOut" },
  };

  const staggerContainer = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0A0F1F 0%, #141A34 50%, #1B2448 100%)",
        paddingTop: "100px",
        paddingBottom: "60px",
      }}
    >
      <Container>
        <motion.div initial="initial" animate="animate" variants={staggerContainer}>
          <Row className="mb-5">
            <Col lg={12} className="text-center">
              <motion.div variants={fadeInUp}>
                <h1 className="display-3 fw-bold mb-4 holo-glow">Community</h1>
                <p
                  className="lead fs-4 mb-5"
                  style={{ color: "#B8C5D6", maxWidth: "800px", margin: "0 auto" }}
                >
                  Join the conversations, contribute, and explore updates.
                </p>
              </motion.div>
            </Col>
          </Row>
          <Row>
            <Col lg={12}>
              <motion.div variants={fadeInUp}>
                <Card
                  className="holo-card pulse-glow border-0 text-center"
                  style={{
                    background: "rgba(15, 21, 48, 0.7)",
                    backdropFilter: "blur(15px)",
                  }}
                >
                  <Card.Body className="p-5">
                    <h3 className="display-6 fw-bold mb-4 holo-glow">Welcome to the Community</h3>
                    <p
                      className="lead fs-5 mb-4"
                      style={{ color: "#B8C5D6", maxWidth: "600px", margin: "0 auto" }}
                    >
                      Connect with other users, share your experiences, and learn from the community.
                    </p>
                    <p style={{ color: "#E8F4FD" }}>
                      Guides, user forums, and developer resources are available to help you make the
                      most of PhishShield.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>
        </motion.div>
      </Container>
    </div>
  );
};

export default CommunityPage;
