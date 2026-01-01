import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import "../styles/hologram.css";

const Terms = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: "easeOut" }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = process.env.PUBLIC_URL + "/Application Files.zip";
    link.download = "Application Files.zip";
    link.click();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0A0F1F 0%, #141A34 50%, #1B2448 100%)",
      paddingTop: "100px",
      paddingBottom: "60px"
    }}>
      <Container>
        <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.12 } } }}>
          <Row className="mb-4">
            <Col className="text-center">
              <motion.h1 variants={fadeInUp} className="display-4 fw-bold holo-glow mb-3" style={{ color: "#E8F4FD" }}>
                Terms of Service
              </motion.h1>
              <motion.p variants={fadeInUp} className="lead" style={{ color: "#B8C5D6", maxWidth: "900px", margin: "0 auto" }}>
                These terms govern your use of PhishShield. Read them carefully — using the service indicates acceptance.
              </motion.p>
            </Col>
          </Row>

          <Row className="g-4 mb-4">
            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#7CC9FF", fontWeight: 700 }}>License & Usage</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      PhishShield is licensed to the deploying organization. The organization is responsible for internal policies, user consent, and usage governance.
                    </p>
                    <ul style={{ color: "#B8C5D6" }}>
                      <li>Single-tenant, on-prem deployment by default.</li>
                      <li>No external data sharing without admin opt-in.</li>
                    </ul>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#6E3AFF", fontWeight: 700 }}>Limitations & Liability</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      While PhishShield aims to catch most threats, no system is perfect. The deploying organization assumes responsibility for final blocking policies and business-critical decisions.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="g-4 mb-4">
            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.65)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#00A4FF", fontWeight: 700 }}>Acceptable Use</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Users must not attempt to bypass security, reverse-engineer model weights, or extract private data from the deployed server.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.65)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#FF6B6B", fontWeight: 700 }}>Governing Law & Disputes</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      These terms are governed by the laws where the deploying organization is registered. For the FYP demo, university policies take precedence.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="mb-5">
            <Col>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.6)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#E8F4FD", fontWeight: 700 }}>Updates to Terms</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Terms may be updated; admins will be notified and changes will be logged. Continued use after updates indicates acceptance.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          {/* CTA */}
          <Row>
            <Col>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card text-center border-0" style={{ background: "linear-gradient(135deg, rgba(110,58,255,0.06), rgba(0,164,255,0.04))", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#E8F4FD" }}>Agree & Install</h5>
                    <p style={{ color: "#B8C5D6" }}>By installing you accept these terms (for demo use, please check with your supervisor).</p>
                    <div className="d-flex gap-3 justify-content-center mt-3">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button onClick={handleDownload} className="btn-primary-hero">Download Installer</Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button as="a"
                                href="https://drive.google.com/file/d/1T6woe-TIHJcyCsZydVLD-YRmVPQeVxru/view?usp=sharing"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary-hero">
                          Demo Video
                        </Button>
                      </motion.div>
                    </div>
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

export default Terms;
