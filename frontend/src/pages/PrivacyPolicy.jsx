import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import "../styles/hologram.css";

const Privacy = () => {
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
        <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.15 } } }}>
          <Row className="mb-4">
            <Col lg={12} className="text-center">
              <motion.h1 variants={fadeInUp} className="display-4 fw-bold holo-glow mb-3" style={{ color: "#E8F4FD" }}>
                Privacy Policy
              </motion.h1>
              <motion.p variants={fadeInUp} className="lead" style={{ color: "#B8C5D6", maxWidth: "900px", margin: "0 auto" }}>
                We respect your privacy. This document explains what data we collect, why we collect it, and how we protect it when you use PhishShield.
              </motion.p>
            </Col>
          </Row>

          <Row className="g-4 mb-4">
            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#7CC9FF", fontWeight: 700 }}>Data We Collect</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      We collect metadata, threat scores, and anonymized telemetry required to improve detection. Raw user content is processed in-memory and not stored unless explicitly flagged and consented.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#6E3AFF", fontWeight: 700 }}>How We Use Data</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Data powers threat detection models and analytics dashboards. We never transmit sensitive content off-prem without explicit admin consent and we support on-prem deployments only.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#00A4FF", fontWeight: 700 }}>Retention & Rights</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      You control retention policies. Admins can configure automatic purges, PII masking, and audit logs. Users can request deletion of personally-identifiable data per organization policy.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col lg={12}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.65)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h4 style={{ color: "#E8F4FD", fontWeight: 700 }}>Security Measures</h4>
                    <ul style={{ color: "#B8C5D6", lineHeight: 1.9 }}>
                      <li>On-prem deployment only — no cloud egress unless explicitly enabled.</li>
                      <li>TLS/mTLS for internal service communication and encrypted storage.</li>
                      <li>Role-based access control; admin audit logs and immutable event trails.</li>
                      <li>Optional differential privacy for local model updates.</li>
                    </ul>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="mb-5">
            <Col lg={12}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.6)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h4 style={{ color: "#7CC9FF", fontWeight: 700 }}>Contact & Privacy Requests</h4>
                    <p style={{ color: "#B8C5D6" }}>
                      For privacy-related inquiries or data deletion requests contact your organization’s IT admin. PhishShield provides tooling for data export, masking, and deletion.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          {/* CTA */}
          <Row>
            <Col lg={12}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card text-center border-0" style={{ background: "linear-gradient(135deg, rgba(110,58,255,0.06), rgba(0,164,255,0.04))", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#E8F4FD" }}>Want the installer or demo?</h5>
                    <div className="d-flex gap-3 justify-content-center mt-3">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button onClick={handleDownload} className="btn-primary-hero">Download</Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button as="a"
                                href="https://drive.google.com/file/d/1T6woe-TIHJcyCsZydVLD-YRmVPQeVxru/view?usp=sharing"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary-hero">
                          Watch Demo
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

export default Privacy;
